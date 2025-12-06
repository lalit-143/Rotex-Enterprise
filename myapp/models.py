from django.db import models
from django.urls import reverse
from django.utils.text import slugify

# Create your models here.

class Product(models.Model):
    category = models.CharField(max_length=100, default=None)
    name = models.CharField(max_length=100)
    image = models.ImageField(upload_to = 'products', default=None)
    description = models.TextField(default=None)
    specs = models.JSONField(default=list, blank=True)
    slug = models.SlugField(default='', max_length=200, editable=False, unique=True)
    
    def get_absolute_url(self):
        kwargs = {
            'id': self.id,
            'slug': self.slug,
        }
        return reverse('product_detail', kwargs=kwargs)
    
    def save(self, *args, **kwargs):
        value = self.name
        self.slug = slugify(value, allow_unicode=True)
        super().save(*args, **kwargs)
    
    def __str__(self):
        return str(self.id) + " - " + self.category + " - " + self.name
    
    
class DisplayProduct(models.Model):
    show_products = models.ManyToManyField(Product, related_name='display_show_products', blank=True)
    hide_products = models.ManyToManyField(Product, related_name='display_hide_products', blank=True)
    
    def __str__(self):
        return str(self.id) + " - Display Product"
    
class Industry(models.Model):
    name = models.CharField(max_length=100)
    image = models.ImageField(upload_to = 'industries', default=None)
    description = models.TextField(default=None)
    
    def __str__(self):
        return str(self.id) + " - " + self.name
 

class Contact(models.Model):
    phone1 = models.CharField(max_length=15, default=None)
    phone2 = models.CharField(max_length=15, default=None)
    phone3 = models.CharField(max_length=15, default=None)
    urgent_phone = models.CharField(max_length=15, default=None)
    email = models.EmailField(default=None)
    business_hours = models.CharField(max_length=100)
    address = models.TextField(default=None)
    work_address = models.TextField(default=None)
    add_url = models.TextField(default=None)
    linkdin = models.CharField(max_length=100, default=None, blank=True)    
    facebook = models.CharField(max_length=100, default=None, blank=True)
    twitter = models.CharField(max_length=100, default=None, blank=True)
    instagram = models.CharField(max_length=100, default=None, blank=True)
        
    def __str__(self):
        return str(self.id) + " - " + " Contact Details "


class Certificate(models.Model):
    iso1_name = models.CharField(max_length=100)
    iso1_image = models.FileField(upload_to='certificates')
    iso2_name = models.CharField(max_length=100)
    iso2_image = models.FileField(upload_to='certificates')
    iso3_name = models.CharField(max_length=100)
    iso3_image = models.FileField(upload_to='certificates')
    show_gst = models.BooleanField(default=True)
    gst_pdf = models.FileField(upload_to='certificates', blank=True)
    show_udyam = models.BooleanField(default=True)
    udyam_pdf = models.FileField(upload_to='certificates', blank=True)
    
    def __str__(self):
        return "All Certificates"
    
    
class Blog(models.Model):
    title = models.CharField(max_length=200)
    date = models.DateField()
    image = models.ImageField(upload_to='blogs', blank=True, default=None)
    content = models.JSONField(default=list)
    readtime = models.PositiveIntegerField(default=0)
    likes = models.PositiveIntegerField(default=0)
    tags = models.JSONField(default=list)
    slug = models.SlugField(default='', max_length=200, editable=False, unique=True)
    
    def get_absolute_url(self):
        kwargs = {
            'id': self.id,
            'slug': self.slug,
        }
        return reverse('blog_detail', kwargs=kwargs)
    
    def save(self, *args, **kwargs):
        value = self.title
        self.slug = slugify(value, allow_unicode=True)
        super().save(*args, **kwargs)
    
    def __str__(self):
        return str(self.id) + " - " + str(self.date) + " - " + str(self.readtime) + " Min - Likes : " + str(self.likes) 
        # return str(self.id) + " - " + str(self.title)
        
    def get_absolute_url(self): 
        return f"/blog/detail/{self.id}/"
    

class Enquiry(models.Model):
    name = models.CharField(max_length=100, default=None)
    email = models.EmailField(default=None, blank=True)
    phone = models.CharField(max_length=15, default=None, blank=True)
    message = models.TextField(default=None, blank=True)
    
    def __str__(self):
        return str(self.id) + " - " + self.name + " - " + self.email + " - " + self.phone
    
class Quote(models.Model):
    contact = models.CharField(max_length=100, default=None)
    product = models.ForeignKey(Product, on_delete=models.CASCADE, null=True, blank=True)
    
    def __str__(self):
        return str(self.id) + " - " + self.contact + " - " + self.product.name

class Newsletter(models.Model):
    email = models.EmailField(default=None)
    
    def __str__(self):
        return str(self.id) + " - " + self.email

class City(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=100, unique=True)

    def __str__(self):
        return self.name
