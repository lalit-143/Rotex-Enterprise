from django.contrib.sitemaps import Sitemap
from django.urls import reverse
from .models import *
from django.utils.timezone import now

class StaticSitemap(Sitemap):
    def items(self):
        return ['home', 'about', 'products', 'industries', 'quality', 'contact', 'blog']

    def location(self, item):
        return reverse(item)

class ProductSitemap(Sitemap):
    def items(self):
        return Product.objects.all()

    def location(self, item):
        return reverse('product_detail', args=[item.slug])

class BlogSitemap(Sitemap):
    def items(self):
        return Blog.objects.filter(date__lte=now()).order_by('-date')

    def location(self, item):
        return reverse('blog_detail', args=[item.slug, item.id])

class ProductCitySitemap(Sitemap):
    def items(self):
        products = Product.objects.all()
        cities = City.objects.all()
        return [(product, city) for product in products for city in cities]

    def location(self, obj):
        product, city = obj
        return f'/products/{product.slug}/{city.slug}/'

class ExtendedSitemap(Sitemap):
    def items(self):
        static_pages = ['home', 'about', 'products', 'industries', 'quality', 'contact', 'blog']
        products = Product.objects.all()
        cities = City.objects.all()
        product_city_pages = [(product, city) for product in products for city in cities]
        return static_pages + product_city_pages

    def location(self, item):
        if isinstance(item, tuple):
            product, city = item
            return f'/products/{product.slug}/{city.slug}/'
        return reverse(item)


