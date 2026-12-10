# frozen_string_literal: true

# Load the chapters' images lazily. The print pages load them eagerly, so that they're in the PDFs.
Jekyll::Hooks.register :chapters, :post_convert do |doc|
  doc.content = doc.content.gsub(/<img (?![^>]*\b(?:class|loading)=)/, '<img loading="lazy" decoding="async" ')
end
