<?php

namespace App\Controller;

use App\Entity\Usuario;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Annotation\Route;

class MeController extends AbstractController
{
    // --- 0. FUNCIÓN QUE DEVUELVE LOS DATOS AL INICIAR SESIÓN ---
    #[Route('/api/me', name: 'api_me', methods: ['GET'])]
    public function me(): JsonResponse
    {
        /** @var Usuario $user */
        $user = $this->getUser();

        if (!$user) {
            return $this->json(['message' => 'No autorizado'], 401);
        }

        return $this->json([
            'id' => $user->getId(),
            'email' => $user->getEmail(),
            'roles' => $user->getRoles(),
            'nombre' => $user->getNombre(), 
            'foto' => $user->getFoto() 
        ]);
    }

    // --- 1. FUNCIÓN PARA CAMBIAR PASSWORD ---
    #[Route('/api/me/change-password', name: 'api_me_change_password', methods: ['POST'])]
    public function changePassword(
        Request $request, 
        UserPasswordHasherInterface $hasher, 
        EntityManagerInterface $em
    ): JsonResponse {
        
        /** @var Usuario $user */
        $user = $this->getUser();

        if (!$user) {
            return $this->json(['message' => 'Sesión expirada o no válida'], 401);
        }

        $data = json_decode($request->getContent(), true);
        $actual = $data['passwordActual'] ?? '';
        $nueva = $data['passwordNueva'] ?? '';

        if (!$hasher->isPasswordValid($user, $actual)) {
            return $this->json(['message' => 'La contraseña actual no es correcta'], 400);
        }

        if (strlen($nueva) < 6) {
            return $this->json(['message' => 'La nueva contraseña debe tener al menos 6 caracteres'], 400);
        }

        $user->setPassword($hasher->hashPassword($user, $nueva));
        $em->flush();

        return $this->json(['message' => '¡Contraseña actualizada correctamente!']);
    }

    // --- 2. FUNCIÓN PARA LA FOTO DE PERFIL ---
#[Route('/api/me/upload-avatar', name: 'api_me_upload_avatar', methods: ['POST'])]
    public function uploadAvatar(Request $request, EntityManagerInterface $em): JsonResponse
    {
        $userToken = $this->getUser();

        if (!$userToken) {
            return $this->json(['message' => 'No autorizado'], 401);
        }

        // 🚨 LA CLAVE DE ORO: Buscamos al usuario por su email real en la Base de Datos
        $usuarioDB = $em->getRepository(Usuario::class)->findOneBy([
            'email' => $userToken->getUserIdentifier()
        ]);

        /** @var \Symfony\Component\HttpFoundation\File\UploadedFile|null $file */
        $file = $request->files->get('avatar');
        
        if (!$file || !$file->isValid()) {
            return $this->json(['message' => 'El servidor no ha recibido ningún archivo.'], 400);
        }

        $extension = $file->getClientOriginalExtension() ?: 'jpg';
        $nombreArchivo = uniqid() . '.' . $extension;

        try {
            $file->move(
                $this->getParameter('kernel.project_dir') . '/public/uploads/avatars',
                $nombreArchivo
            );

            // Guardamos en el usuario REAL de la base de datos
            $usuarioDB->setFoto($nombreArchivo);
            $em->flush(); // Ahora SÍ se guardará en DBeaver

            return $this->json([
                'message' => 'Foto actualizada con éxito',
                'url' => 'http://localhost:8000/uploads/avatars/' . $nombreArchivo,
                'fileName' => $nombreArchivo 
            ]);
            
        } catch (\Exception $e) {
            return $this->json(['message' => 'Error interno: ' . $e->getMessage()], 500);
        }
    }
}