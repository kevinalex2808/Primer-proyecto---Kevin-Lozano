<?php

namespace App\Repository;

use App\Entity\Usuario;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Component\Security\Core\Exception\UnsupportedUserException;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Security\Core\User\PasswordUpgraderInterface;

/**
 * @extends ServiceEntityRepository<Usuario>
 */
class UsuarioRepository extends ServiceEntityRepository implements PasswordUpgraderInterface
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Usuario::class);
    }

    /**
     * Used to upgrade (rehash) the user's password automatically over time.
     */
    public function upgradePassword(PasswordAuthenticatedUserInterface $user, string $newHashedPassword): void
    {
        if (!$user instanceof Usuario) {
            throw new UnsupportedUserException(sprintf('Instances of "%s" are not supported.', $user::class));
        }

        $user->setPassword($newHashedPassword);
        $this->getEntityManager()->persist($user);
        $this->getEntityManager()->flush();
    }

    //    /**
    //     * @return Usuario[] Returns an array of Usuario objects
    //     */
    //    public function findByExampleField($value): array
    //    {
    //        return $this->createQueryBuilder('u')
    //            ->andWhere('u.exampleField = :val')
    //            ->setParameter('val', $value)
    //            ->orderBy('u.id', 'ASC')
    //            ->setMaxResults(10)
    //            ->getQuery()
    //            ->getResult()
    //        ;
    //    }

    //    public function findOneBySomeField($value): ?Usuario
    //    {
    //        return $this->createQueryBuilder('u')
    //            ->andWhere('u.exampleField = :val')
    //            ->setParameter('val', $value)
    //            ->getQuery()
    //            ->getOneOrNullResult()
    //        ;
    //    }
    /**
    * Busca usuarios cuyo email o nombre contenga el término indicado (ignorando mayúsculas/minúsculas).
    *
    * @return Usuario[]
    */
    public function buscarPorEmailONombre(?string $term): array
    {
        if ($term === null || $term === '') {
            return [];
        }

        $normalizado = '%' . mb_strtolower($term) . '%';

        return $this->createQueryBuilder('u')
            ->andWhere('LOWER(u.email) LIKE :term OR LOWER(u.nombre) LIKE :term')
            ->setParameter('term', $normalizado)
            ->orderBy('u.nombre', 'ASC')
            ->getQuery()
            ->getResult();
    }


    /**
     * Cuenta cuántas tareas tiene cada estado para un usuario específico.
     * * @return array
     */
    public function contarTareasPorEstado(int $usuarioId): array
    {
        return $this->createQueryBuilder('u')
            ->innerJoin('u.tareas', 't') // Unimos el usuario con sus tareas
            ->select('t.estado AS estado, COUNT(t.id) AS total') // Seleccionamos estado y el conteo
            ->andWhere('u.id = :usuarioId')
            ->setParameter('usuarioId', $usuarioId)
            ->groupBy('t.estado') // Agrupamos por estado (pendiente, completada, etc.)
            ->getQuery()
            ->getArrayResult(); // Usamos getArrayResult porque no devolvemos objetos Usuario, sino datos sueltos
    }
}
