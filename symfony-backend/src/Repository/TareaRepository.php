<?php

namespace App\Repository;

use App\Entity\Tarea;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Tarea>
 */
class TareaRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Tarea::class);
    }

    //    /**
    //     * @return Tarea[] Returns an array of Tarea objects
    //     */
    //    public function findByExampleField($value): array
    //    {
    //        return $this->createQueryBuilder('t')
    //            ->andWhere('t.exampleField = :val')
    //            ->setParameter('val', $value)
    //            ->orderBy('t.id', 'ASC')
    //            ->setMaxResults(10)
    //            ->getQuery()
    //            ->getResult()
    //        ;
    //    }

    //    public function findOneBySomeField($value): ?Tarea
    //    {
    //        return $this->createQueryBuilder('t')
    //            ->andWhere('t.exampleField = :val')
    //            ->setParameter('val', $value)
    //            ->getQuery()
    //            ->getOneOrNullResult()
    //        ;

    /**
     * Devuelve todas las tareas de un usuario ordenadas de la más reciente a la más antigua.
     *
     * @return Tarea[]
     */
    public function findByUsuarioOrdenadas(int $usuarioId): array
    {
        $qb = $this->createQueryBuilder('t');

        return $qb
            ->andWhere('t.usuario = :usuarioId')
            ->setParameter('usuarioId', $usuarioId)
            ->orderBy('t.fechaCreacion', 'DESC')
            ->getQuery()
            ->getResult();
    }

    /**
     * Busca tareas de un usuario aplicando filtros opcionales de estado y texto.
     *
     * @return Tarea[]
     */
    public function buscarPorFiltros(int $usuarioId, ?string $estado = null, ?string $texto = null): array
    {
        $qb = $this->createQueryBuilder('t')
            ->andWhere('t.usuario = :usuarioId')
            ->setParameter('usuarioId', $usuarioId);

        if ($estado) {
            $qb->andWhere('t.estado = :estado')
               ->setParameter('estado', $estado);
        }

        if ($texto) {
            $qb->andWhere('t.titulo LIKE :texto OR t.descripcion LIKE :texto')
               ->setParameter('texto', '%' . $texto . '%');
        }

        return $qb->orderBy('t.fechaCreacion', 'DESC')
            ->getQuery()
            ->getResult();
    }

    /**
     * Reto Práctico: Devuelve tareas pendientes cuya fecha límite 
     * está dentro del intervalo indicado (ej. próximas 24h).
     *
     * @return Tarea[]
     */
    public function findPendientesPorVencer(int $usuarioId, \DateInterval $intervalo): array
    {
        $ahora = new \DateTime();
        $fechaLimiteMaxima = (clone $ahora)->add($intervalo);

        return $this->createQueryBuilder('t')
            ->andWhere('t.usuario = :usuarioId')
            ->andWhere('t.estado != :estadoCompletada')
            ->andWhere('t.fechaLimite BETWEEN :ahora AND :limite')
            ->setParameter('usuarioId', $usuarioId)
            ->setParameter('estadoCompletada', 'completada')
            ->setParameter('ahora', $ahora)
            ->setParameter('limite', $fechaLimiteMaxima)
            ->orderBy('t.fechaLimite', 'ASC')
            ->getQuery()
            ->getResult();
    }

    //    }

    /**
     * Obtiene estadísticas de tareas para un usuario:
     * Totales por estado y totales por prioridad.
     */
    public function getEstadisticas(int $usuarioId): array
    {
        // 1. Contamos por Estado
        $porEstado = $this->createQueryBuilder('t')
            ->select('t.estado, COUNT(t.id) as total')
            ->andWhere('t.usuario = :usuarioId')
            ->setParameter('usuarioId', $usuarioId)
            ->groupBy('t.estado')
            ->getQuery()
            ->getResult();

        // 2. Contamos por Prioridad
        $porPrioridad = $this->createQueryBuilder('t')
            ->select('t.prioridad, COUNT(t.id) as total')
            ->andWhere('t.usuario = :usuarioId')
            ->setParameter('usuarioId', $usuarioId)
            ->groupBy('t.prioridad')
            ->getQuery()
            ->getResult();

        return [
            'estados' => $porEstado,
            'prioridades' => $porPrioridad
        ];
    }

    /**
     * Busca tareas pendientes de TODOS los usuarios que venzan en el intervalo indicado.
     * Útil para el comando de recordatorios (Cron Job).
     */
    public function findPendientesPorVencerGlobal(\DateInterval $intervalo): array
    {
        $ahora = new \DateTime();
        $fechaLimiteMaxima = (clone $ahora)->add($intervalo);

        return $this->createQueryBuilder('t')
            ->andWhere('t.estado != :estadoCompletada')
            ->andWhere('t.fechaLimite BETWEEN :ahora AND :limite')
            ->setParameter('estadoCompletada', 'completada')
            ->setParameter('ahora', $ahora)
            ->setParameter('limite', $fechaLimiteMaxima)
            ->orderBy('t.fechaLimite', 'ASC')
            ->getQuery()
            ->getResult();
    }
}
