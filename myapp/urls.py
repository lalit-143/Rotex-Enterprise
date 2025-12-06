from django.urls import path
from myapp import views
from myapp import ytviews
from django.views.generic.base import TemplateView

# Sitemaps
from django.contrib.sitemaps.views import sitemap
from .sitemaps import *

sitemaps = {
    'static': StaticSitemap,
    'products': ProductSitemap,
    'blogs': BlogSitemap,
    'product_city': ProductCitySitemap,
}

urlpatterns = [
    path('', views.home, name="home"),
    path('sitemap.xml/', sitemap, {'sitemaps': sitemaps}, name='django.contrib.sitemaps.views.sitemap'),
    path('robots.txt', TemplateView.as_view(template_name="robots.txt", content_type="text/plain")),
    path('about/', views.about, name="about"),
    path('products/', views.products, name="products"),
    path('products/<str:slug>/', views.product_detail, name="product_detail"),
    path('products/<str:product_slug>/<str:city>/', views.product_city_detail, name="product_city_detail"),
    path('industries/', views.industries, name="industries"),
    path('quality/', views.quality, name="quality"),
    path('contact/', views.contact, name="contact"),
    path('blog/', views.blog, name="blog"),
    path('blog/detail/<str:slug>-<int:id>/', views.blog_detail, name="blog_detail"),
    path('blog/like/<int:id>/', views.blog_like, name="blog_like"),
    path('enquiry/', views.submit_enquiry, name="submit_enquiry"),
    path('submit-quote/', views.submit_quote, name="submit_quote"),
    path('subscribe/', views.subscribe_newsletter, name="subscribe_newsletter"),
    path('chatbot/', views.chatbot, name="chatbot"),

    path('api/youtube/metadata/', ytviews.fetch_video_metadata, name='fetch_video_metadata'),
]