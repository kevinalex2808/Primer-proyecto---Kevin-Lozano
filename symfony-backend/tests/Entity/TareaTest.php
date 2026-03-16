<?php

namespace App\Tests\Entity;

use App\Entity\Tarea;
use PHPUnit\Framework\TestCase;

class TareaTest extends TestCase
{
    public function testCrearTareaAsignaTituloCorrectamente(): void
    {
        // 1. Preparación (Arrange)
        $tarea = new Tarea();
        $tituloEsperado = 'Aprender PHPUnit';

        // 2. Acción (Act)
        $tarea->setTitulo($tituloEsperado);

        // 3. Comprobación (Assert)
        $this->assertEquals($tituloEsperado, $tarea->getTitulo());
    }
}