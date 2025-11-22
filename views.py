from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework import status
from .models import UserSettings
from users.models import CustomUser

@api_view(['GET', 'PUT'])
@permission_classes([AllowAny])
def user_settings(request):
    # Для тестирования берем первого пользователя
    user = CustomUser.objects.first()
    if not user:
        return Response({'error': 'Нет пользователей в системе'}, status=status.HTTP_400_BAD_REQUEST)
    
    settings, created = UserSettings.objects.get_or_create(user=user)
    
    if request.method == 'GET':
        return Response({
            'notifications': settings.notifications,
            'theme': settings.theme
        })
    
    elif request.method == 'PUT':
        settings.notifications = request.data.get('notifications', settings.notifications)
        settings.theme = request.data.get('theme', settings.theme)
        settings.save()
        
        return Response({
            'notifications': settings.notifications,
            'theme': settings.theme,
            'status': 'updated'
        })