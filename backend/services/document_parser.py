import PyPDF2
import requests
from bs4 import BeautifulSoup
import io

class DocumentParser:
    """Handles parsing of different input types (PDF, URL, Text)."""

    def parse(self, file=None, url=None, text=None):
        """
        Extracts text content from the provided input.
        """
        if file:
            return self._parse_pdf(file)
        elif url:
            return self._parse_url(url)
        elif text:
            return text
        else:
            raise ValueError("No input provided (file, url, or text).")

    def _parse_pdf(self, file_storage):
        """Extracts text from an uploaded PDF file."""
        try:
            pdf_reader = PyPDF2.PdfReader(file_storage.stream)
            text = ""
            for page in pdf_reader.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
            return text
        except Exception as e:
            print(f"Error parsing PDF: {e}")
            return None

    def _parse_url(self, url):
        """Extracts text content from a URL."""
        try:
            headers = {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36'
            }
            response = requests.get(url, headers=headers, timeout=10)
            response.raise_for_status() # Raise an exception for bad status codes
            
            soup = BeautifulSoup(response.content, 'html.parser')
            
            # Remove script and style elements
            for script_or_style in soup(["script", "style"]):
                script_or_style.decompose()
            
            # Get text
            text = soup.get_text()
            
            # Break into lines and remove leading/trailing space on each
            lines = (line.strip() for line in text.splitlines())
            # Break multi-headlines into a line each
            chunks = (phrase.strip() for line in lines for phrase in line.split("  "))
            # Drop blank lines
            text = '\n'.join(chunk for chunk in chunks if chunk)
            
            return text
        except requests.RequestException as e:
            print(f"Error fetching URL: {e}")
            return None