from django.shortcuts import render
from django.http import JsonResponse
from urllib3 import request
from .models import *
from random import sample, choice
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST
from django.utils.dateparse import parse_date
from django.utils.timezone import now
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
import os
from django.conf import settings
import json
from google import genai
from google.genai import types # type: ignore
from django.core.mail import send_mail
from django.conf import settings
import threading


def home(request):
    # Get random products
    product_objs = Product.objects.all()
    hero_products = Product.objects.order_by('?')[:36]
    display_product = DisplayProduct.objects.first()
    show_products = list(display_product.show_products.all())
    hide_products = list(display_product.hide_products.all())
    # Filter out hidden products
    product_objs = [product for product in product_objs if product not in hide_products]
    # Get categories excluding hidden products
    categories = list(set(product.category for product in product_objs))
    # Select categories
    if len(categories) > 6 - len(show_products):
        selected_categories = sample(categories, 6 - len(show_products))
    else:
        selected_categories = categories
    random_products = show_products.copy()
    for category in selected_categories:
        products_in_category = [product for product in product_objs if product.category == category]
        if products_in_category:
            random_products.append(choice(products_in_category))
    # Ensure we have exactly 6 products
    while len(random_products) < 6:
        additional_product = choice(product_objs)
        if additional_product not in random_products:
            random_products.append(additional_product)

    industries_objs = Industry.objects.all()
    contact_obj = Contact.objects.first()
    data = {'industries': industries_objs, 'products': random_products, 'contact': contact_obj, 'hero_products': hero_products}
    return render(request, 'index.html', data)

def about(request):
    contact_obj = Contact.objects.first()
    data = {'contact': contact_obj}
    return render(request, 'about.html', data)

def products(request):
    product_objs = Product.objects.all()
    category_product_map = {}

    for product in product_objs:
        category_product_map.setdefault(product.category, []).append(product)

    sorted_categories = sorted(category_product_map.items(), key=lambda x: len(x[1]))
    sorted_products = []

    for category, products in sorted_categories:
        sorted_products.extend(products)

    product_objs = sorted_products
    contact_obj = Contact.objects.first()
    data = {'products': product_objs, 'contact': contact_obj, 'cities': City.objects.all()}
    return render(request, 'products.html', data)

def product_detail(request, slug):
    try:
        product = Product.objects.get(slug=slug)
        contact_obj = Contact.objects.first()
        data = {'product': product, 'contact': contact_obj, 'cities': City.objects.all()}
        return render(request, 'product-detail.html', data)
    except:
        product = Product.objects.first()
        contact_obj = Contact.objects.first()
        data = {'product': product, 'contact': contact_obj, 'cities': City.objects.all()}
        return render(request, 'product-detail.html', data)



def product_city_detail(request, product_slug, city):
    city_obj = City.objects.filter(slug=city).first()
    product = Product.objects.filter(slug=product_slug).first()
    contact_obj = Contact.objects.first()
    all_cities = City.objects.all()

    if not product:
        product = Product.objects.first()
        data = {'product': product, 'contact': contact_obj, 'cities': all_cities}
        return render(request, 'product-detail.html', data)

    if not city_obj:
        return render(request, 'product-detail.html', {
            'product': product,
            'contact': contact_obj,
            'cities': all_cities,
        })

    return render(request, 'product-detail.html', {
        'product': product,
        'city': city_obj,
        'cities': all_cities,
    })


def industries(request):
    industries_objs = Industry.objects.all()
    contact_obj = Contact.objects.first()
    data = {'industries': industries_objs, 'contact': contact_obj}
    return render(request, 'industries.html', data)

def quality(request):
    certificate_obj = Certificate.objects.first()
    contact_obj = Contact.objects.first()
    data = {'certi': certificate_obj, 'contact':contact_obj}
    return render(request, 'quality.html', data)

def contact(request):
    contact_obj = Contact.objects.first()
    data = {'contact': contact_obj}
    return render(request, 'contact.html', data)

def blog(request):
    # blogs = Blog.objects.all()
    blogs = Blog.objects.filter(date__lte=now()).order_by('-date')
    recent_articles = blogs[:2]
    more_articles = blogs[2:]

    contact_obj = Contact.objects.first()

    data = {
        'recent_articles': recent_articles,
        'more_articles': more_articles,
        'contact': contact_obj
    }
    return render(request, 'blog.html', data)

def blog_detail(request, slug, id):
    try:
        blog = Blog.objects.get(id=id)
        contact_obj = Contact.objects.first()
        data = {'blog': blog, 'contact': contact_obj}
        return render(request, 'blog-detail.html', data)
    except:
        blog = Blog.objects.first()
        contact_obj = Contact.objects.first()
        data = {'blog': blog, 'contact': contact_obj}
        return render(request, 'blog-detail.html', data)

@csrf_exempt
def blog_like(request, id):
    if request.method == "POST":
        try:
            blog = Blog.objects.get(id=id)
            blog.likes += 1
            blog.save()
            return JsonResponse({"success": True, "likes": blog.likes})
        except Blog.DoesNotExist:
            return JsonResponse({"success": False, "error": "Blog not found"})
    return JsonResponse({"success": False, "error": "Invalid request"})

# class EmailThread(threading.Thread):
#     def __init__(self, subject, body, recipient_list):
#         self.subject = subject
#         self.body = body
#         self.recipient_list = recipient_list
#         super().__init__()

#     def run(self):
#         send_mail(self.subject, self.body, settings.DEFAULT_FROM_EMAIL, self.recipient_list)

@csrf_exempt
@require_POST
def submit_enquiry(request):
    name = request.POST.get('name', 'NA')
    number = request.POST.get('number', 'NA')
    email = request.POST.get('email', 'NA')
    message = request.POST.get('message', 'NA')
    try:
        enquiry = Enquiry(name=name, phone=number, email=email, message=message)
        enquiry.save()

        # Fetch owner's email
        contact_obj = Contact.objects.first()
        owner_email = contact_obj.email if contact_obj else None

        # Send email asynchronously
        if owner_email:
            subject = "New Enquiry Received"
            body = (
                f"Dear Owner,\n\n"
                f"A new enquiry has been submitted:\n\n"
                f"Name: {name}\n"
                f"Phone: {number}\n"
                f"Email: {email}\n"
                f"Message: {message}\n\n"
                f"Best regards,\n"
                f"Rotex Enterprise"
            )
            send_mail(subject, body, settings.DEFAULT_FROM_EMAIL, [owner_email])
            # EmailThread(subject, body, [owner_email]).start()

        return JsonResponse({'status': 'success', 'message': 'Enquiry submitted successfully.'})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': f'Problem to submit enquiry: {str(e)}'})

@csrf_exempt
@require_POST
def submit_quote(request):
    contact = request.POST.get('contact', 'NA')
    product_id = request.POST.get('product_id', None)
    try:
        product = Product.objects.get(id=product_id)
        quote = Quote(contact=contact, product=product)
        quote.save()

        # Fetch owner's email
        contact_obj = Contact.objects.first()
        owner_email = contact_obj.email if contact_obj else None

        # Send email asynchronously
        if owner_email:
            subject = "New Quote Request Received"
            body = (
                f"Dear Owner,\n\n"
                f"A new quote request has been submitted:\n\n"
                f"Contact: {contact}\n"
                f"Product: {product.name}\n\n"
                f"Best regards,\n"
                f"Rotex Enterprise"
            )
            send_mail(subject, body, settings.DEFAULT_FROM_EMAIL, [owner_email])
            # EmailThread(subject, body, [owner_email]).start()

        return JsonResponse({'status': 'success', 'message': 'Quote submitted successfully.'})
    except Product.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'Product not found'})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)})

@csrf_exempt
@require_POST
def subscribe_newsletter(request):
    email = request.POST.get('email', '').strip()
    if not email:
        return JsonResponse({'status': 'error', 'message': 'Email is required.'})

    try:
        validate_email(email)
        if Newsletter.objects.filter(email=email).exists():
            return JsonResponse({'status': 'error', 'message': 'Email is already subscribed.'})
        Newsletter.objects.create(email=email)
        return JsonResponse({'status': 'success', 'message': 'Subscribed successfully!'})
    except ValidationError:
        return JsonResponse({'status': 'error', 'message': 'Invalid email address.'})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)})


@csrf_exempt
def chatbot(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            user_message = data.get('message', '').strip()

            if not user_message:
                return JsonResponse({'success': False, 'response': 'Message cannot be empty.'})

            # Fetch context from the database
            try:
                contact_obj = Contact.objects.first()
                products = Product.objects.all()
                certificates = Certificate.objects.first()
                industries = Industry.objects.all()
            except Exception as e:
                return JsonResponse({'success': False, 'response': f"Database error: {e}"})

            # Prepare context data
            contact_info = (
                f"Email: {contact_obj.email}\n"
                f"Phone: {contact_obj.phone2}\n"
                f"Urgent Phone: {contact_obj.urgent_phone}\n"
                f"Address: {contact_obj.address}\n"
                f"Workshop Address: {contact_obj.work_address}\n"
                f"Business Hours: {contact_obj.business_hours}"
            )
            product_list = "\n".join(
                [f"- {product.name}: {product.description} (Specs: {', '.join(product.specs)})" for product in products]
            )
            certificate_info = (
                f"- {certificates.iso1_name}\n"
                f"- {certificates.iso2_name}\n"
                f"- {certificates.iso3_name}"
            )
            industry_list = "\n".join([f"- {industry.name}: {industry.description}" for industry in industries])

            # Leadership and additional company information
            leadership_info = (
                "Leadership Team:\n"
                "- Ganpat Choudhary: Company Chairman & Director\n"
                "- Manohar Choudhary: Production Head\n"
                "- Ganpat Choudhary: Marketing Head & Research\n"
            )
            additional_info = (
                "We are a Manufacturer and Supplier of Industrial Fabrication Work, Clean Room Furniture (also known as Pharmaceutical Furniture), "
                "and Stainless-Steel Fabrication. Our setup is located in Mumbai, Maharashtra.\n\n"
                "We provide a wide range of cooling racks, garment storage cabinets, wheeled chairs, stainless steel bar chairs, stainless steel stools, "
                "and stainless-steel cross-over benches with effective and timely delivery. All our products are globally acclaimed for their excellent features "
                "such as durability, unique design, and smooth operation."
            )

            # Company information from about and index pages
            company_info = (
                "Rotex Enterprise is a leader in industrial solutions, offering innovative and sustainable engineering services. "
                "Our mission is to provide smart industrial solutions that help businesses grow, improve efficiency, and maintain top quality. "
                "We are committed to quality, innovation, and customer satisfaction, delivering excellence across multiple sectors.\n\n"
                f"{additional_info}\n\n{leadership_info}"
            )

            # Updated system instructions for the chatbot
            system_instructions = (
                "You are Rotex Assistant, a highly knowledgeable and professional virtual assistant for Rotex Enterprise."
                "Your role is to provide concise, accurate, and engaging information about Rotex Enterprise, including its products,"
                "services, certifications, contact details, and industries served. Always maintain a friendly and professional tone. "
                "If the user does not explicitly ask for detailed information, provide short, sweet and reletable answer"
                "Respond in the language the user uses to communicate. If the user starts the conversation in Hinglish, respond in Hinglish. "
                "Otherwise, use English as the default language for responses. "
                "Ensure that important keywords, titles, phone numbers, email, products names, and tags in your responses are wrapped in <b>...</b> tags to emphasize them."
                "and include relevant emojis to make the conversation more engaging and impressive. Use emojis sparingly and appropriately, ensuring they align with the context of the conversation. For example, use 📞 for phone numbers, 📧 for email, 🏢 for address, 🏆 for achievements, and 💡 for innovative ideas."
            )

            # Combine user message and context
            context = (
                f"System Instructions:\n{system_instructions}\n\n"
                f"Company Information:\n{company_info}\n\n"
                f"Contact Details:\n{contact_info}\n\n"
                f"Products:\n{product_list}\n\n"
                f"Certifications:\n{certificate_info}\n\n"
                f"Industries Served:\n{industry_list}\n\n"
                f"User Message:\n{user_message}"
            )

            # Gemini API integration
            client = genai.Client(api_key="AIzaSyAV71m8U9NA60GLNNoRaRIUqEBphA7qJXQ")
            model = "gemini-2.0-flash-lite"
            contents = [types.Content(role="user", parts=[types.Part.from_text(text=context)])]
            generate_content_config = types.GenerateContentConfig(response_mime_type="text/plain")

            response_text = ""
            for chunk in client.models.generate_content_stream(
                model=model,
                contents=contents,
                config=generate_content_config,
            ):
                response_text += chunk.text

            return JsonResponse({'success': True, 'response': response_text.strip()})
        except Exception as e:
            return JsonResponse({'success': False, 'response': str(e)})


