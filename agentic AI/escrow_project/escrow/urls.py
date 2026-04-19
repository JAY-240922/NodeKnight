from django.urls import path
from . import views

urlpatterns = [
    path('', views.dashboard_view, name='dashboard'),
    path('switch-user/', views.switch_user_view, name='switch_user'),
    path('escrow/<int:escrow_id>/', views.escrow_detail_view, name='escrow_detail'),
    path('escrow/<int:escrow_id>/action/', views.escrow_action_view, name='escrow_action'),
]
