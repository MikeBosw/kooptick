"""wiring URL Configuration

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/2.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include
from django.urls import path
from rest_framework import routers
from rest_framework_simplejwt.views import (
    TokenRefreshView,)

from healthz import views as healthv
from realties import views as realtiesv
from users import views as usersv
from bookings import views as bookingsv
from integrations import views as integrationsv
from invoices import views as invoicesv
from preferences import views as preferencesv
from . import settings

router = routers.DefaultRouter()
router.register(r'api/(?P<version>(v1))/users', usersv.UserViewSet)
router.register(r'api/(?P<version>(v1))/realties', realtiesv.RealtyViewSet)
router.register(r'api/(?P<version>(v1))/bookings', bookingsv.BookingViewSet)
router.register(r'api/(?P<version>(v1))/integrations', integrationsv.IntegrationViewSet)
router.register(r'api/(?P<version>(v1))/invoices', invoicesv.InvoiceViewSet)
router.register(r'api/(?P<version>(v1))/clients', invoicesv.InvoiceClientViewSet)
router.register(r'api/(?P<version>(v1))/lineitems', invoicesv.CustomLineItemViewSet)
router.register(r'api/(?P<version>(v1))/preferences/fees', preferencesv.ManagementFeeFormulaViewSet)

urlpatterns = [
    path('healthz', healthv.current_datetime),
    path('healthz/', healthv.current_datetime),
    path('admin/', admin.site.urls),
    path('', include(router.urls)),
    path('api-auth/', include('rest_framework.urls', namespace='rest_framework')),
    path('api/v1/token/', usersv.HoomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/v1/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/v1/token-of/', usersv.HoomTokenImpersonatePairView.as_view(), name='token_impersonate_pair'),
]

# This makes user uploads work when in dev.
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
