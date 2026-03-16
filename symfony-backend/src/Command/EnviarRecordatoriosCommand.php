<?php

namespace App\Command;

use App\Repository\TareaRepository;
use App\Service\NotificacionUsuario;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

#[AsCommand(
    name: 'app:enviar-recordatorios',
    description: 'Busca tareas que vencen en 24h y envía un recordatorio por email.',
)]
class EnviarRecordatoriosCommand extends Command
{
    public function __construct(
        private readonly TareaRepository $tareaRepository,
        private readonly NotificacionUsuario $notificacionUsuario
    ) {
        parent::__construct();
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $io->title('Iniciando proceso de recordatorios...');

        // 1. Definimos el intervalo (Tareas que vencen en las próximas 24 horas)
        $intervalo = new \DateInterval('P1D'); 
        
        // 2. Usamos el método que ya tienes en el Repository (o uno similar)
        // Nota: Asegúrate de que el usuarioId 1 es solo para pruebas o itera sobre todos los usuarios
        $tareasPróximas = $this->tareaRepository->findPendientesPorVencerGlobal($intervalo);

        if (empty($tareasPróximas)) {
            $io->info('No hay tareas próximas a vencer.');
            return Command::SUCCESS;
        }

        $count = 0;
        foreach ($tareasPróximas as $tarea) {
            $enviado = $this->notificacionUsuario->enviarRecordatorioVencimiento($tarea);
            if ($enviado) {
                $count++;
                $io->text("✔ Recordatorio enviado para: {$tarea->getTitulo()}");
            }
        }

        $io->success("Proceso finalizado. Se enviaron $count recordatorios.");

        return Command::SUCCESS;
    }
}
