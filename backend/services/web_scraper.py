import requests
from bs4 import BeautifulSoup

def scrape_url_text(url: str) -> str:
    """
    Fetches the HTML content of a URL and extracts visible text.
    Returns the concatenated text string.
    """
    try:
        # Add basic headers to prevent immediate blocking by simple bots prevention
        headers = {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
        
        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()

        soup = BeautifulSoup(response.content, 'html.parser')

        # Remove script and style elements
        for script_or_style in soup(['script', 'style', 'noscript', 'meta', 'link']):
            script_or_style.decompose()

        # Get text
        text = soup.get_text(separator=' ')

        # Break into lines and remove leading and trailing space on each
        lines = (line.strip() for line in text.splitlines())
        # Break multi-headlines into a line each
        chunks = (phrase.strip() for line in lines for phrase in line.split("  "))
        # Drop blank lines
        cleaned_text = '\n'.join(chunk for chunk in chunks if chunk)
        
        return cleaned_text

    except requests.exceptions.HTTPError as e:
        if e.response.status_code in [401, 403]:
            raise Exception("This website has strong bot protection (like Cloudflare) and blocks automated scanners. Please use the 'Text Snippet' mode to paste the text manually.")
        raise Exception(f"Failed to fetch content from the website (Error Code: {e.response.status_code}).")
    except requests.exceptions.ConnectionError:
        raise Exception("Unable to reach the website. Please check if the URL is correct and your internet connection is stable.")
    except requests.exceptions.Timeout:
        raise Exception("The connection timed out. The website might be too slow or blocking automated requests.")
    except requests.exceptions.RequestException as e:
        raise Exception(f"Connectivity issue: Could not establish a link to this URL. Verify the address and try again.")
    except Exception as e:
        raise Exception(f"Audit processing error: {str(e)}")
