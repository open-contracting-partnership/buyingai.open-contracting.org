# Connect the chapters in _chapters/ to their sections in _data/sections.yml, and add each chapter's print page, from
# which scripts/build_pdfs.py prints its PDF.
module Chapters
  # Markdown emphasis, like "*AI basics*", "Ways to _buy AI_" or "**bold**".
  EMPHASIS = /(\*\*|__|\*|_)(.+?)\1/

  # Markdown text as plain text, without links or emphasis.
  def self.plain_text(text)
    text.gsub(/\[([^\]]+)\]\([^)]*\)/, '\1').gsub(EMPHASIS, '\2').gsub(/\s+/, " ").strip
  end

  # The chapter's description: its Who/What box's "What" line, or else its first long paragraph.
  def self.description(doc)
    text = doc.data["what"] ||
           doc.content.split("\n\n").find { |p| p.strip.length > 50 && !p.strip.start_with?("#", "{%") } ||
           ""
    text = plain_text(text)
    text.length > 160 ? "#{text[0, text.rindex(" ", 159)]}…" : text
  end

  class Generator < Jekyll::Generator
    priority :highest

    def generate(site)
      documents = site.collections["chapters"].docs.to_h { |doc| [doc.basename_without_ext, doc] }
      chapters = []

      site.data["sections"].each.with_index(1) do |section, number|
        section["number"] = number
        section["label"] = format("%02d", number)
        section["chapters"].each do |chapter|
          doc = documents.delete(chapter["slug"]) || raise("_data/sections.yml: no _chapters/#{chapter["slug"]}.md")
          chapter["url"] = doc.url
          chapters << [doc, section, chapter]
        end
      end
      raise "_data/sections.yml: no section for _chapters/#{documents.keys.first}.md" if documents.any?

      chapters.each.with_index(1) do |(doc, section, chapter), order|
        # The title in front matter is Markdown. The page's title is its plain text.
        heading = chapter["heading"] = doc.data.fetch("title")
        doc.data.merge!(
          "title" => Chapters.plain_text(heading),
          "heading" => heading,
          "description" => Chapters.description(doc),
          "section" => section,
          "chapter" => chapter,
          # Number the saved PDF by the chapter's position, so that downloads sort in reading order.
          "download_name" => format("buyingai-%02d-%s.pdf", order, doc.basename_without_ext.sub(/\A\d+-/, ""))
        )
        doc.data["previous_chapter"] = chapters[order - 2][0] if order > 1
        doc.data["next_chapter"] = chapters[order][0] if order < chapters.size
        site.pages << print_page(site, doc)
      end
    end

    private

    def print_page(site, doc)
      page = Jekyll::PageWithoutAFile.new(site, site.source, doc.url, "print.md")
      page.content = doc.content
      page.data.merge!(doc.data.slice("title", "heading", "subtitle", "who", "what", "section"))
      page.data.merge!(
        "layout" => "print",
        "canonical_url" => doc.url,
        "print" => true,
        "sitemap" => false
      )
      page
    end
  end

  module Filters
    # A title's emphasis as highlighted spans, like the chapter's heading.
    def highlight_emphasis(input)
      CGI.escapeHTML(input.to_s).gsub(EMPHASIS) { %(<span class="bg-green-200 px-1 py-0.5 rounded not-italic">#{$2}</span>) }
    end

    def plain_text(input)
      Chapters.plain_text(input.to_s)
    end

    # Text with its "**bold**" Markdown as <strong> elements, and a line break allowed after each slash.
    def bold(input)
      CGI.escapeHTML(input.to_s).gsub("/", "/<wbr>").gsub(/\*\*([^*]+?)\*\*/) { %(<strong class="font-bold">#{$1}</strong>) }
    end
  end
end

Liquid::Template.register_filter(Chapters::Filters)
