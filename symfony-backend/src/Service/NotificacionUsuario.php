<?php

namespace App\Service;

use App\Entity\Tarea;
use App\Entity\Usuario;
use Psr\Log\LoggerInterface;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Address;
use Symfony\Component\Mime\Email;
use Twig\Environment;

class NotificacionUsuario
{
    private const TEMPLATE_BIENVENIDA = 'emails/bienvenida.html.twig';
    private const TEMPLATE_RESET_PASSWORD = 'emails/reset_password.html.twig';
    private const TEMPLATE_CUENTA_BORRADA = 'emails/cuenta_borrada.html.twig'; // 👈 1. Añadimos la nueva plantilla
    private const TEMPLATE_TAREA_URGENTE = 'emails/tarea_urgente.html.twig';

    public function __construct(
        private readonly MailerInterface $mailer,
        private readonly Environment $twig,
        private readonly ?LoggerInterface $logger = null,
        // 👇 2. Cambiamos el nombre y correo genérico por el de tu proyecto
        private readonly string $fromEmail = 'noreply@taskmaster.com',
        private readonly string $fromName = 'TaskMaster'
    ) {
    }

    public function enviarBienvenida(Usuario $usuario): bool
    {
        $context = [
            'usuario' => $usuario,
        ];

        return $this->enviarCorreo(
            usuario: $usuario,
            asunto: '¡Bienvenido a TaskMaster!', // 👈 Asunto más llamativo
            template: self::TEMPLATE_BIENVENIDA,
            contexto: $context
        );
    }

    public function enviarResetPassword(Usuario $usuario, string $passwordTemporal): bool
    {
        $context = [
            'usuario' => $usuario,
            'passwordTemporal' => $passwordTemporal,
        ];

        return $this->enviarCorreo(
            usuario: $usuario,
            asunto: 'Tus nuevas credenciales de acceso', // 👈 Asunto más profesional
            template: self::TEMPLATE_RESET_PASSWORD,
            contexto: $context
        );
    }

    // 👇 3. NUEVA FUNCIÓN PARA CUANDO EL ADMIN BORRA UNA CUENTA 👇
    public function enviarCuentaBorrada(Usuario $usuario): bool
    {
        $context = [
            'usuario' => $usuario,
        ];

        return $this->enviarCorreo(
            usuario: $usuario,
            asunto: 'Aviso importante: Tu cuenta ha sido eliminada',
            template: self::TEMPLATE_CUENTA_BORRADA,
            contexto: $context
        );
    }

    private function enviarCorreo(
        Usuario $usuario,
        string $asunto,
        string $template,
        array $contexto
    ): bool {
        $to = new Address(
            address: (string) $usuario->getEmail(),
            name: $usuario->getNombre() ?? ''
        );

        try {
            $html = $this->twig->render($template, $contexto);

            $email = (new Email())
                ->from(new Address($this->fromEmail, $this->fromName))
                ->to($to)
                ->subject($asunto)
                ->html($html);

            $this->mailer->send($email);

            return true;
        } catch (TransportExceptionInterface|\Throwable $exception) {
            $this->logger?->error('No se pudo enviar el correo al usuario.', [
                'usuarioId' => $usuario->getId(),
                'email' => $usuario->getEmail(),
                'template' => $template,
                'exception' => $exception,
            ]);

            return false;
        }
    }

    /**
     * Envía un aviso inmediato para tareas con prioridad ALTA
     */
    public function enviarAvisoTareaUrgente(Tarea $tarea): bool
    {
        $usuario = $tarea->getUsuario();
        if (!$usuario) return false;

        return $this->enviarCorreo(
            usuario: $usuario,
            asunto: '⚠️ Tarea Urgente: ' . $tarea->getTitulo(),
            template: self::TEMPLATE_TAREA_URGENTE,
            contexto: ['usuario' => $usuario, 'tarea' => $tarea]
        );
    }

    /**
     * Envía el recordatorio de vencimiento (el que usa el comando)
     */
    public function enviarRecordatorioVencimiento(Tarea $tarea): bool
    {
        $usuario = $tarea->getUsuario();
        if (!$usuario) return false;

        return $this->enviarCorreo(
            usuario: $usuario,
            asunto: '⏰ Recordatorio: Tu tarea vence pronto',
            template: 'emails/recordatorio_vencimiento.html.twig',
            contexto: ['usuario' => $usuario, 'tarea' => $tarea]
        );
    }
}