<?php

namespace App\Service;

use App\Entity\Tarea;
use App\Entity\Usuario;
use App\Repository\TareaRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class TareaManager
{
    private const ESTADOS_VALIDOS = ['pendiente', 'en_progreso', 'completada'];
    private const PRIORIDADES_VALIDAS = ['baja', 'media', 'alta'];

    public function __construct(
        private readonly TareaRepository $tareaRepository,
        private readonly EntityManagerInterface $entityManager,
        // 👇 1. Inyectamos tu servicio de notificaciones
        private readonly NotificacionUsuario $notificacionUsuario 
    ) {
    }

    public function listarPorUsuario(int $usuarioId, array $filtros = []): array
    {
        return $this->tareaRepository->buscarPorFiltros(
            $usuarioId,
            $filtros['estado'] ?? null,
            $filtros['texto'] ?? null
        );
    }

    public function crear(array $payload, Usuario $usuario): Tarea
    {
        $titulo = $payload['titulo'] ?? null;
        $estado = $payload['estado'] ?? 'pendiente';
        $prioridad = $payload['prioridad'] ?? 'media';

        if (!$titulo) {
            throw new BadRequestHttpException('El título es obligatorio.');
        }

        if (!in_array($estado, self::ESTADOS_VALIDOS, true)) {
            throw new BadRequestHttpException('Estado no válido.');
        }

        if (!in_array($prioridad, self::PRIORIDADES_VALIDAS, true)) {
            throw new BadRequestHttpException('Prioridad no válida.');
        }

        $tarea = (new Tarea())
            ->setTitulo($titulo)
            ->setDescripcion($payload['descripcion'] ?? null)
            ->setEstado($estado)
            ->setPrioridad($prioridad)
            ->setFechaCreacion(new \DateTimeImmutable())
            ->setFechaLimite(isset($payload['fechaLimite']) ? new \DateTime($payload['fechaLimite']) : null)
            ->setUsuario($usuario);

        if ($tarea->getFechaLimite() && $tarea->getFechaLimite() < new \DateTime()) {
            throw new BadRequestHttpException('La fecha límite no puede ser anterior a hoy.');
        }

        $this->entityManager->persist($tarea);
        $this->entityManager->flush();

        // 👇 2. Disparar email si la tarea nace con prioridad alta
        if ($tarea->getPrioridad() === 'alta') {
            $this->notificacionUsuario->enviarAvisoTareaUrgente($tarea);
        }

        return $tarea;
    }

    public function actualizar(Tarea $tarea, array $payload): Tarea
    {
        if (isset($payload['titulo']) && $payload['titulo'] === '') {
            throw new BadRequestHttpException('El título no puede quedar vacío.');
        }

        if (isset($payload['estado']) && !in_array($payload['estado'], self::ESTADOS_VALIDOS, true)) {
            throw new BadRequestHttpException('Estado no válido.');
        }

        if (isset($payload['prioridad']) && !in_array($payload['prioridad'], self::PRIORIDADES_VALIDAS, true)) {
            throw new BadRequestHttpException('Prioridad no válida.');
        }

        // Guardamos el estado anterior de la prioridad para comparar
        $prioridadAnterior = $tarea->getPrioridad();

        $tarea
            ->setTitulo($payload['titulo'] ?? $tarea->getTitulo())
            ->setDescripcion($payload['descripcion'] ?? $tarea->getDescripcion())
            ->setEstado($payload['estado'] ?? $tarea->getEstado())
            ->setPrioridad($payload['prioridad'] ?? $tarea->getPrioridad())
            ->setFechaLimite(isset($payload['fechaLimite']) ? new \DateTime($payload['fechaLimite']) : $tarea->getFechaLimite());

        $this->entityManager->flush();

        // 👇 3. Disparar email si se ha cambiado la prioridad a 'alta' ahora
        if ($tarea->getPrioridad() === 'alta' && $prioridadAnterior !== 'alta') {
            $this->notificacionUsuario->enviarAvisoTareaUrgente($tarea);
        }

        return $tarea;
    }

    public function cambiarEstado(Tarea $tarea, string $estado): Tarea
    {
        if (!in_array($estado, self::ESTADOS_VALIDOS, true)) {
            throw new BadRequestHttpException('Estado no válido.');
        }

        $tarea->setEstado($estado);
        $this->entityManager->flush();

        return $tarea;
    }

    public function eliminar(Tarea $tarea): void
    {
        $this->entityManager->remove($tarea);
        $this->entityManager->flush();
    }

    public function aseguraPerteneceAUsuario(?Tarea $tarea, int $usuarioId): Tarea
    {
        if (!$tarea || $tarea->getUsuario()?->getId() !== $usuarioId) {
            throw new NotFoundHttpException('Tarea no encontrada para este usuario.');
        }

        return $tarea;
    }

    public function listarPendientes(int $usuarioId): array
    {
        return $this->listarPorUsuario($usuarioId, ['estado' => 'pendiente']);
    }
}