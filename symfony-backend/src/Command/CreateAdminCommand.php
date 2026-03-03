<?php

namespace App\Command;

use App\Entity\Usuario;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

#[AsCommand(
    name: 'app:create-admin',
    description: 'Crea un usuario administrador por defecto si no existe.'
)]
final class CreateAdminCommand extends Command
{
    // Definimos los valores por defecto
    private const ADMIN_EMAIL = 'admin@example.com';
    private const ADMIN_PASSWORD = 'password123';
    private const ADMIN_NOMBRE = 'Administrador Sistema';

    public function __construct(
        private readonly EntityManagerInterface $entityManager,
        private readonly UserPasswordHasherInterface $passwordHasher
    ) {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this
            ->addOption('email', null, InputOption::VALUE_OPTIONAL, 'Email del administrador')
            ->addOption('password', null, InputOption::VALUE_OPTIONAL, 'Contraseña del administrador')
            ->addOption('nombre', null, InputOption::VALUE_OPTIONAL, 'Nombre del administrador');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);

        // Usamos las constantes en lugar de las opciones (por ahora)
        $email = $input->getOption('email') ?: self::ADMIN_EMAIL;
        $passwordPlano = $input->getOption('password') ?: self::ADMIN_PASSWORD;
        $nombre = $input->getOption('nombre') ?: self::ADMIN_NOMBRE;

        $io->title('Creación de administrador por defecto');
        $io->text(sprintf('Email objetivo: %s', $email));

        $usuarioExistente = $this->entityManager
            ->getRepository(Usuario::class)
            ->findOneBy(['email' => $email]);

        // Lógica de idempotencia: si ya existe, no hacemos nada y salimos con éxito
        if ($usuarioExistente) {
            $io->warning('Ya existe un usuario con ese email. No se realizaron cambios.');
            return Command::SUCCESS;
        }

        $usuario = (new Usuario())
            ->setEmail($email)
            ->setNombre($nombre)
            ->setRoles(['ROLE_ADMIN', 'ROLE_USER']);

        $usuario->setPassword($this->passwordHasher->hashPassword($usuario, $passwordPlano));

        $this->entityManager->persist($usuario);
        $this->entityManager->flush();

        $io->success('Administrador creado correctamente. Cambia la contraseña al iniciar sesión.');

        return Command::SUCCESS;
    }
}