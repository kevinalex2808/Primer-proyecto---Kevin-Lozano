<?php

namespace App\Controller\Admin;

use App\Entity\Usuario; // 👈 Importante para el autocompletado
use App\Repository\UsuarioRepository;
use App\Service\AdministradorUsuarioService;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;
use Doctrine\ORM\EntityManagerInterface; 
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

// ❌ HEMOS QUITADO EL #[Route] DE AQUÍ PARA EVITAR CONFLICTOS ❌
class UsuarioController extends AbstractController
{
    public function __construct(
        private readonly AdministradorUsuarioService $adminUsuarios,
        private readonly UsuarioRepository $usuarioRepository
    ) {
    }

    // 1. LISTADO
    #[Route('/api/admin/users', name: 'api_admin_users_list', methods: ['GET'])]
    public function list(): JsonResponse 
    {
        $usuarios = $this->usuarioRepository->findAll();
        return $this->json($usuarios);
    }

    // 2. CREAR
    #[Route('/api/admin/users', name: 'api_admin_users_create', methods: ['POST'])]
    public function create(Request $request): JsonResponse 
    {
        $payload = json_decode($request->getContent(), true) ?? [];
        $usuario = $this->adminUsuarios->crear($payload);
        return $this->json($usuario, JsonResponse::HTTP_CREATED);
    }

    // 3. RESET PASSWORD (ADMIN)
    #[Route('/api/admin/users/{id}/reset-password', name: 'api_admin_users_reset_password', methods: ['POST'])]
    public function resetPassword(int $id): JsonResponse 
    {
        $usuario = $this->usuarioRepository->find($id);
        if (!$usuario) return $this->json(['message' => 'Usuario no encontrado'], 404);
        
        $passwordTemporal = $this->adminUsuarios->resetearPassword($usuario);
        return $this->json([
            'message' => 'Password reseteada correctamente',
            'password_temporal' => $passwordTemporal,
        ]);
    }

   // 4. ELIMINAR
    #[Route('/api/admin/users/{id}', name: 'api_admin_users_delete', methods: ['DELETE'])]
    public function delete(
        int $id, 
        EntityManagerInterface $em,
        \App\Service\NotificacionUsuario $notificacion // 👈 1. Inyectamos el servicio de correos
    ): JsonResponse 
    {
        $usuario = $this->usuarioRepository->find($id);
        if (!$usuario) {
            return $this->json(['message' => 'Usuario no encontrado'], 404);
        }
        
        // 👇 2. ENVIAMOS EL CORREO PRIMERO (Si lo borramos antes, perdemos su email)
        $notificacion->enviarCuentaBorrada($usuario);
        
        // 3. AHORA SÍ, LO BORRAMOS DE LA BASE DE DATOS
        $em->remove($usuario);
        $em->flush();
        
        return $this->json(['message' => 'Usuario eliminado y notificado por correo']);
    }

    // 5. CAMBIAR MI PROPIA CONTRASEÑA (LA QUE USA ANGULAR)
    #[Route('/api/user/change-password', name: 'api_user_change_password_profile', methods: ['POST'])]
    public function changeMyPassword(
        Request $request, 
        UserPasswordHasherInterface $hasher, 
        EntityManagerInterface $em
    ): JsonResponse {
        /** @var Usuario $usuario */
        $usuario = $this->getUser(); 

        if (!$usuario) {
            return $this->json(['message' => 'No autenticado'], 401);
        }

        $data = json_decode($request->getContent(), true);
        
        // Validar que los campos existan
        $actual = $data['passwordActual'] ?? '';
        $nueva = $data['passwordNueva'] ?? '';

        if (!$hasher->isPasswordValid($usuario, $actual)) {
            return $this->json(['message' => 'La contraseña actual es incorrecta'], 400);
        }

        if (strlen($nueva) < 6) {
            return $this->json(['message' => 'La nueva contraseña debe tener al menos 6 caracteres'], 400);
        }

        $usuario->setPassword($hasher->hashPassword($usuario, $nueva));
        $em->flush();

        return $this->json(['message' => 'Contraseña actualizada correctamente']);
    }
}