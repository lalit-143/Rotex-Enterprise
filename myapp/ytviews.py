import re
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
import yt_dlp

# Simulate browser headers
HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    'Accept-Language': 'en-US,en;q=0.9'
}

COOKIE_PATH = '/home/lalit143/Rotex_Enterprise/media/cookies.txt'


def clean_url(url):
    match = re.search(r'(?:v=|/)([0-9A-Za-z_-]{11})', url)
    return f"https://youtube.com/watch?v={match.group(1)}" if match else url


def get_formats(url):
    try:
        opts = {
            'cookiefile': COOKIE_PATH,
            'http_headers': HEADERS,
            'quiet': True,
            'no_warnings': True,
        }
        with yt_dlp.YoutubeDL(opts) as ydl:
            info = ydl.extract_info(url, download=False)
            formats = info.get('formats', [])
            return info, formats
    except Exception as e:
        print("YT-DLP error:", e)
        return None, []


@api_view(['POST'])
def fetch_video_metadata(request):
    url = request.data.get('url')
    if not url:
        return Response({'error': 'URL is required'}, status=status.HTTP_400_BAD_REQUEST)

    url = clean_url(url)
    info, formats = get_formats(url)

    if not info:
        return Response({'error': 'Could not fetch video info'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    # ✅ Only m4a audio (AAC) format
    audio_format = next(
        (f for f in formats if f.get('vcodec') == 'none'
         and f.get('acodec', '').startswith('mp4a')
         and f.get('protocol') == 'https'),
        None
    )
    audio_url = audio_format.get('url') if audio_format else None

    video_options = []
    for fmt in formats:
        if fmt.get('vcodec') != 'none' and fmt.get('acodec') == 'none' and fmt.get('protocol') == 'https':
            height = fmt.get('height')
            if height:
                filesize = fmt.get('filesize', 0)
                size_mb = round(filesize / (1024 * 1024), 2) if filesize else 'Unknown'
                video_options.append({
                    'format_id': fmt['format_id'],
                    'resolution': fmt.get('resolution', f'{height}p'),
                    'height': height,
                    'filesize': f"{size_mb} MB" if size_mb != 'Unknown' else 'Unknown',
                    'url': fmt.get('url')
                })

    return Response({
        'title': info.get('title'),
        'duration': info.get('duration_string') or f"{info.get('duration', 0)} sec",
        'thumbnail': info.get('thumbnail'),
        'audio_url': audio_url,
        'video_options': sorted(video_options, key=lambda x: x['height'], reverse=True),
    }, status=status.HTTP_200_OK)
