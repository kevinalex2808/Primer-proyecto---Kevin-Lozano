<?php

namespace App\Controller;

use App\Entity\Usuario;
use App\Repository\UsuarioRepository; // 👈 Importante para buscar al usuario
use App\Service\AdministradorUsuarioService; // 👈 Importante para resetear la password
use App\Service\NotificacionUsuario;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Log\LoggerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Annotation\Route;

final class AuthController extends AbstractController
{
    public function __construct(
        private readonly UserPasswordHasherInterface $passwordHasher,
        private readonly EntityManagerInterface $entityManager,
        private readonly NotificacionUsuario $notificacionUsuario,
        private readonly LoggerInterface $logger
    ) {
    }

    // --- 1. REGISTRO DE USUARIOS ---
    #[Route('/api/auth/register', name: 'api_auth_register', methods: ['POST'])]
    public function register(Request $request): JsonResponse
    {
        $payload = json_decode($request->getContent(), true) ?? [];

        if (!isset($payload['email'], $payload['password'])) {
            throw new BadRequestHttpException('Faltan campos obligatorios.');
        }

        $usuario = (new Usuario())
            ->setEmail($payload['email'])
            ->setNombre($payload['nombre'] ?? 'Nuevo usuario')
            ->setRoles($payload['roles'] ?? ['ROLE_USER']);

        $usuario->setPassword($this->passwordHasher->hashPassword($usuario, $payload['password']));

        $this->entityManager->persist($usuario);
        $this->entityManager->flush();

        // Intentamos enviar el correo de bienvenida
        try {
            if (!$this->notificacionUsuario->enviarBienvenida($usuario)) {
                $this->logger->warning('No se pudo enviar la bienvenida tras el registro.', [
                    'usuarioId' => $usuario->getId(),
                    'email' => $usuario->getEmail(),
                ]);
            }
        } catch (\Throwable $exception) {
            $this->logger->error('Fallo inesperado al enviar la bienvenida.', [
                'usuarioId' => $usuario->getId(),
                'exception' => $exception,
            ]);
        }

        return $this->json(['message' => 'Usuario registrado correctamente']);
    }

    // --- 2. LOGIN (Gestionado por Lexik JWT) ---
    #[Route('/api/login', name: 'api_auth_login', methods: ['POST'])]
    public function login(): void
    {
        throw new \LogicException('El login JWT lo gestiona Lexik.');
    }

    // --- 3. ¿OLVIDASTE TU CONTRASEÑA? (NUEVO) ---
    #[Route('/api/auth/forgot-password', name: 'api_auth_forgot_password', methods: ['POST'])]
    public function forgotPassword(
        Request $request, 
        UsuarioRepository $usuarioRepository, 
        AdministradorUsuarioService $adminService
    ): JsonResponse {
        
        $data = json_decode($request->getContent(), true);
        $email = $data['email'] ?? '';

        // Buscamos al usuario por su email
        $usuario = $usuarioRepository->findOneBy(['email' => $email]);

        if ($usuario) {
            // Reutilizamos el servicio que genera la password temporal y envía el email
            $adminService->resetearPassword($usuario);
        }

        // Por seguridad, devolvemos siempre el mismo mensaje (evita que los hackers
        // sepan qué correos existen en nuestra base de datos).
        return $this->json([
            'message' => 'Si el correo existe, recibirás una nueva contraseña en breve.'
        ]);
    }
}