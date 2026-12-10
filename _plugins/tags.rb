# Liquid tags for the chapters' blocks. Each converts its Markdown content with the site's converter, and outputs one
# HTML block, which kramdown leaves as is.
module Tags
  def self.markdown(context, text)
    context.registers[:site].find_converter_instance(Jekyll::Converters::Markdown).convert(text.strip).strip
  end

  # The HTML without its paragraph, if it is one paragraph.
  def self.unwrap(html)
    html.match?(%r{\A<p>((?!</p>).)*</p>\z}m) ? html.delete_prefix("<p>").delete_suffix("</p>") : html
  end

  # Add classes to the HTML's tags that have no attributes.
  def self.style(html, classes)
    classes.reduce(html) { |memo, (tag, value)| memo.gsub("<#{tag}>", %(<#{tag} class="#{value}">)) }
  end

  def self.print?(context)
    context.registers[:page]["print"]
  end

  # {% callout ICON [grey] %}MARKDOWN{% endcallout %}, where ICON is an image in assets/icons/, and the background is green
  # unless "grey". A heading at the start is its title.
  class Callout < Liquid::Block
    PROSE = "callout prose prose-sm max-w-none prose-headings:mb-4 prose-ul:my-2 " \
            "prose-ul:list-disc prose-ul:pl-5 prose-li:my-1 prose-li:text-gray-700 prose-li:leading-relaxed prose-p:my-2 " \
            "prose-p:text-gray-700 prose-p:leading-relaxed prose-a:text-[#17736B] prose-a:underline ml-16".freeze

    def initialize(tag_name, markup, options)
      super
      @icon, background = markup.split
      @color = background == "grey" ? "#E5E7EB" : "#F5F7E6"
    end

    def render(context)
      # The negative margins extend the background to the edges of the content's padding.
      %(<div class="my-8 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-12 lg:px-12 py-6 relative" style="background-color: #{@color}">) +
        %(<img src="/assets/icons/#{@icon}.png" alt="" class="absolute top-6 left-4 sm:left-6 lg:left-12 w-12 h-12 !shadow-none">) +
        %(<div class="#{PROSE}">\n#{Tags.markdown(context, super)}\n</div></div>)
    end
  end

  # {% collapsible [indented:] TITLE %}MARKDOWN{% endcollapsible %} renders a <details> element, open if printing.
  # "indented:" indents it, like a list item.
  class Collapsible < Liquid::Block
    ICON = '<svg class="collapsible-icon" width="20" height="20" viewBox="0 0 20 20" fill="currentColor" ' \
           'aria-hidden="true"><path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 ' \
           '011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd"></path></svg>'.freeze

    def initialize(tag_name, markup, options)
      super
      @indented = markup.strip.start_with?("indented:")
      @title = markup.strip.delete_prefix("indented:").strip
    end

    def render(context)
      wrapper = @indented ? "collapsible-wrapper-bullet" : "collapsible-wrapper"
      %(<details class="#{wrapper}"#{" open" if Tags.print?(context)}>) +
        %(<summary class="collapsible-header">#{ICON}<strong>#{CGI.escapeHTML(@title)}</strong></summary>) +
        %(<div class="collapsible-content">\n#{Tags.markdown(context, super)}\n</div></details>)
    end
  end

  # {% table %}YAML{% endtable %} renders a table, where YAML has "rows" (a list of rows, each a list of cells in
  # Markdown) and optionally a "title" (text), a "description" (Markdown, under the title) and "headers" (a list of
  # text). With headers, every cell has borders. Without, only rows and columns are divided. The YAML is in a fenced
  # code block, so that Markdown linters skip it.
  class Table < Liquid::Block
    FRAME = "!my-6 sm:!my-8 !overflow-x-auto -mx-4 sm:mx-0 !border !border-gray-300".freeze
    RADIUS = "border-radius: 8px 36px 0 0".freeze
    CELL = "!pl-3 sm:!pl-6 !pr-2 sm:!pr-4 !py-3 sm:!py-4 !text-xs sm:!text-sm !text-left !align-top !bg-white " \
           "!leading-relaxed".freeze
    HEADER_CELL = "!pl-3 sm:!pl-6 !pr-2 sm:!pr-4 !py-3 sm:!py-4 !bg-[#EDEBED]/50 !text-left !font-semibold !text-xs " \
                  "sm:!text-sm !text-black !align-top !leading-normal".freeze
    DESCRIPTION = {
      "p" => "!text-base !font-bold !text-black !mt-3 !mb-1",
      "ul" => "table-header-bullets !list-disc !pl-0 !my-2 !space-y-1",
      "li" => "!text-base !text-black !leading-relaxed"
    }.freeze
    CELL_CONTENT = {
      "p" => "!font-semibold !mt-3 !mb-1.5 !text-black !text-xs sm:!text-sm !leading-normal",
      "ul" => "!list-disc !pl-5 !space-y-1.5 !my-0 !leading-relaxed",
      "li" => "!leading-relaxed !text-xs sm:!text-sm"
    }.freeze
    BORDER = "!border-[#6CBA8C]".freeze

    def render(context)
      data = SafeYAML.load(super.strip.delete_prefix("```yaml").delete_suffix("```"))
      headers, rows, title = data["headers"], data.fetch("rows"), data["title"]
      html = +""
      if title
        padding = headers ? "!px-4 sm:!px-6 !py-3 sm:!py-5" : "!px-4 sm:!px-8 !py-4 sm:!py-6"
        html << %(<div class="!bg-[#92C36F] #{padding}" style="#{RADIUS}">)
        html << %(<h3 class="!text-2xl !font-bold !text-black !mb-3 table-title">#{CGI.escapeHTML(title)}</h3>)
        html << Tags.style(Tags.markdown(context, data["description"]), DESCRIPTION) if data["description"]
        html << "</div>"
      end
      html << %(<table class="!my-0 !w-full !min-w-full" style="border-collapse: collapse; border-spacing: 0">)
      html << thead(headers, title) if headers
      html << %(<tbody class="!bg-white">)
      rows.each { |row| html << tr(context, row, grid: !headers.nil?) }
      html << "</tbody></table>"
      %(<div class="#{FRAME}" style="#{RADIUS}">#{html}</div>)
    end

    private

    def thead(headers, title)
      cells = headers.each_with_index.map do |header, index|
        border = if title
                   "!border !border-gray-300 !border-b-0"
                 else
                   "!border-b !border-gray-300#{" !border-r" if index < headers.size - 1}"
                 end
        %(<th class="#{HEADER_CELL} #{border}">#{CGI.escapeHTML(header)}</th>)
      end
      %(<thead class="#{title ? "!bg-[#EDEBED]" : "!bg-[#EDEBED]/50"}"><tr>#{cells.join}</tr></thead>)
    end

    def tr(context, row, grid:)
      cells = row.each_with_index.map do |cell, index|
        border = if grid
                   "!border #{BORDER}"
                 elsif index < row.size - 1
                   "!border-r #{BORDER}"
                 end
        html = Tags.unwrap(Tags.markdown(context, cell.to_s))
        %(<td class="#{CELL} #{border}">#{Tags.style(html, CELL_CONTENT)}</td>)
      end
      %(<tr class="#{grid ? "!border #{BORDER}" : "!border-b #{BORDER} last:!border-b-0"}">#{cells.join}</tr>)
    end
  end
end

Liquid::Template.register_tag("callout", Tags::Callout)
Liquid::Template.register_tag("collapsible", Tags::Collapsible)
Liquid::Template.register_tag("table", Tags::Table)
