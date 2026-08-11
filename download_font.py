import urllib.request
import json
import base64
import os

url = "https://api.github.com/search/code?q=Galgo+in:path+extension:woff2"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
try:
    response = urllib.request.urlopen(req)
    data = json.loads(response.read().decode('utf-8'))
    for item in data.get('items', []):
        print(item['html_url'])
except Exception as e:
    print(e)
