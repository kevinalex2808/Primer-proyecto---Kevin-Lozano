<?php

namespace App\Tests\Service;

use App\Entity\Tarea;
use App\Entity\Usuario;
use App\Repository\TareaRepository;
use App\Service\TareaManager;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\TestCase;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;

class TareaManagerTest extends TestCase
{
    private $tareaRepositoryMock;
    private $entityManagerMock;
    private $tareaManager;

    protected function setUp(): void
    {
        // 1. Creamos los "dobles" de la base de datos para no tocar datos reales
        $this->tareaRepositoryMock = $this->createMock(TareaRepository::class);
        $this->entityManagerMock = $this->createMock(EntityManagerInterface::class);

        // 2. Instanciamos tu servicio inyectándole los dobles
        $this->tareaManager = new TareaManager(
            $this->tareaRepositoryMock,
            $this->entityManagerMock
        );
    }

    public function testCambiarEstadoExitosamente(): void
    {
        $tarea = new Tarea();
        $tarea->setEstado('pendiente');

        // Esperamos que tu código llame a flush() (guardar en BD) exactamente 1 vez
        $this->entityManagerMock->expects($this->once())->method('flush');

        // Ejecutamos tu método
        $resultado = $this->tareaManager->cambiarEstado($tarea, 'completada');

        // Comprobamos que el estado efectivamente cambió
        $this->assertEquals('completada', $resultado->getEstado());
    }

    public function testCambiarEstadoLanzaExcepcionSiEstadoInvalido(): void
    {
        $tarea = new Tarea();

        // Le avisamos a PHPUnit de que esperamos que tu código lance un error
        $this->expectException(BadRequestHttpException::class);
        $this->expectExceptionMessage('Estado no válido.');

        // Intentamos colar un estado falso
        $this->tareaManager->cambiarEstado($tarea, 'inventado');
    }

    public function testCrearLanzaExcepcionSinTitulo(): void
    {
        $usuario = new Usuario();
        $payload = ['descripcion' => 'Una tarea sin titulo'];

        // Esperamos el error de validación de título
        $this->expectException(BadRequestHttpException::class);
        $this->expectExceptionMessage('El título es obligatorio.');

        // Ejecutamos tu método crear
        $this->tareaManager->crear($payload, $usuario);
    }
}