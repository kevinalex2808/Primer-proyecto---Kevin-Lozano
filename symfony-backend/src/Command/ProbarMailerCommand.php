<?php

namespace App\Command;

use App\Entity\Usuario;
use App\Service\NotificacionUsuario;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

#[AsCommand(
    name: 'app:probar-mailer',
    description: 'Construye un usuario ficticio y dispara los correos de prueba',
)]
class ProbarMailerCommand extends Command
{
    // Inyectamos nuestro servicio de notificaciones
    public function __construct(
        private readonly NotificacionUsuario $notificacionUsuario
    ) {
        parent::__construct();
    }

    protected function configure(): void
    {
        // Añadimos la opción que pide el reto para simular sin enviar
        $this->addOption('dry-run', null, InputOption::VALUE_NONE, 'Omite el envío real a Mailtrap');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $isDryRun = $input->getOption('dry-run');

        $io->title('Iniciando prueba del sistema de correos...');

        // 1. Creamos un usuario ficticio "al vuelo" (no se guarda en base de datos)
        $usuario = clone (new Usuario())
            ->setEmail('fake_user_' . time() . '@example.com')
            ->setNombre('Usuario de Consola');

        if ($isDryRun) {
            $io->warning('Modo --dry-run activado: Simulación finalizada. No se enviaron correos reales.');
            return Command::SUCCESS;
        }

        // 2. Disparamos los correos reales
        $io->text('1/2 Enviando correo de bienvenida...');
        $this->notificacionUsuario->enviarBienvenida($usuario);

        // Esperamos 1 solo segundo para no activar la alarma de spam
        sleep(1); 

        $io->text('2/2 Enviando correo de reset temporal...');
        
        // Intentamos enviar el segundo correo
        $segundoEnvio = $this->notificacionUsuario->enviarResetPassword($usuario, 'CLAVE_SECRETA_123');

        // Si Mailtrap nos cerró la conexión de golpe, $segundoEnvio será false.
        // ¡Así que aplicamos un reintento automático!
        if (!$segundoEnvio) {
            $io->warning('Mailtrap cortó la conexión. Reconectando y reintentando...');
            // Al intentar de nuevo, Symfony se da cuenta de que la conexión vieja murió 
            // y abre una totalmente nueva, saltándose el error.
            $this->notificacionUsuario->enviarResetPassword($usuario, 'CLAVE_SECRETA_123');
        }

        $io->success('¡Flujo completado! Revisa tu bandeja de Mailtrap.');
        $io->info('Link directo a tu bandeja: https://mailtrap.io/inboxes');

        return Command::SUCCESS;
    }
}