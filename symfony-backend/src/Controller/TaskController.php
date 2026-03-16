<?php

namespace App\Controller;

use App\Repository\TareaRepository;
use App\Service\TareaManager;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/tasks')]
class TaskController extends AbstractController
{
    public function __construct(
        private readonly TareaManager $tareaManager,            // lógica de negocio
        private readonly TareaRepository $tareaRepository,      // consultas directas
        private readonly EntityManagerInterface $entityManager  // referencias rápidas a entidades
    ) {
    }

    #[Route('', name: 'api_tasks_list', methods: ['GET'])]
    public function list(Request $request): JsonResponse
    {
        $usuario = $this->getUser(); // en el ejercicio 04 estará autenticado
        $usuarioId = $usuario?->getId() ?? (int) $request->query->get('usuarioId', 1); // fallback temporal

        $filtros = [
            'estado' => $request->query->get('estado'),
            'texto' => $request->query->get('q'),
        ];

        $tareas = $this->tareaManager->listarPorUsuario($usuarioId, $filtros); // delega al servicio

        return $this->json($tareas);
    }

    #[Route('', name: 'api_tasks_create', methods: ['POST'])]
    public function create(Request $request): JsonResponse
    {
        $usuario = $this->getUser();
        $usuarioId = $usuario?->getId()
            ?? $request->query->getInt('usuarioId', $request->request->getInt('usuarioId', 1)); // provisional

        $payload = json_decode($request->getContent(), true) ?? []; // convertimos el body a array


        // Validación de formato:
        // Si hay contenido en la petición pero no se puede decodificar, 
        // lanzamos un error 400 antes de procesar la lógica.
        if ($request->getContent() && null === $payload) {
            throw new BadRequestHttpException('El cuerpo de la petición no es un JSON válido.');
        }

        $usuarioObj = $this->entityManager->getReference('App\Entity\Usuario', $usuarioId); // evita SELECT completo
        $tarea = $this->tareaManager->crear($payload, $usuarioObj); // utiliza el servicio para validar y guardar

        return $this->json($tarea, JsonResponse::HTTP_CREATED);
    }

    #[Route('/{id}', name: 'api_tasks_update', methods: ['PUT'])]
    public function update(int $id, Request $request): JsonResponse
    {
        $usuario = $this->getUser();
        $usuarioId = $usuario?->getId()
            ?? $request->query->getInt('usuarioId', $request->request->getInt('usuarioId', 1));

        $tarea = $this->tareaManager->aseguraPerteneceAUsuario(
            $this->tareaRepository->find($id),
            $usuarioId
        );

        $payload = json_decode($request->getContent(), true) ?? [];
        $tarea = $this->tareaManager->actualizar($tarea, $payload); // actualiza campos permitidos

        return $this->json($tarea);

    }

    #[Route('/{id}/status', name: 'api_tasks_change_status', methods: ['PATCH'])]
    public function changeStatus(int $id, Request $request): JsonResponse
    {
        $usuario = $this->getUser();
        $usuarioId = $usuario?->getId()
            ?? $request->query->getInt('usuarioId', $request->request->getInt('usuarioId', 1));

        $tarea = $this->tareaManager->aseguraPerteneceAUsuario(
            $this->tareaRepository->find($id),
            $usuarioId
        );

        $payload = json_decode($request->getContent(), true) ?? [];
        $tarea = $this->tareaManager->cambiarEstado($tarea, $payload['estado'] ?? ''); // controla valores válidos

        return $this->json($tarea);
    }

    #[Route('/{id}', name: 'api_tasks_delete', methods: ['DELETE'])]
    public function delete(int $id, Request $request): JsonResponse
    {
        $usuario = $this->getUser();
        $usuarioId = $usuario?->getId()
            ?? $request->query->getInt('usuarioId', $request->request->getInt('usuarioId', 1));

        $tarea = $this->tareaManager->aseguraPerteneceAUsuario(
            $this->tareaRepository->find($id),
            $usuarioId
        );

        $this->tareaManager->eliminar($tarea); // borra la tarea y responde 204

        /* Respuesta de éxito para eliminación:
        * Aunque el código 204 por estándar no muestra cuerpo, incluimos un mensaje
        * descriptivo para facilitar el seguimiento del flujo de la API. */
        return $this->json(['message' => 'Tarea eliminada correctamente'], JsonResponse::HTTP_NO_CONTENT);
    }

    #[Route('/export/csv', name: 'api_tasks_export_csv', methods: ['GET'])]
    public function export(Request $request): \Symfony\Component\HttpFoundation\Response
    {
        $usuario = $this->getUser();
        $usuarioId = $usuario?->getId() ?? (int) $request->query->get('usuarioId', 1);

        // 1. Obtenemos todas las tareas del usuario (sin filtros para el excel)
        $tareas = $this->tareaManager->listarPorUsuario($usuarioId);

        // 2. Creamos un "archivo" temporal en la memoria de PHP
        $archivo = fopen('php://temp', 'r+');

        // 3. Escribimos la primera fila (los encabezados)
        fputcsv($archivo, ['ID', 'TITULO', 'ESTADO', 'PRIORIDAD', 'FECHA LIMITE', 'CREADA EL']);

        // 4. Metemos los datos de cada tarea
        foreach ($tareas as $t) {
            fputcsv($archivo, [
                $t->getId(),
                $t->getTitulo(),
                $t->getEstado(),
                $t->getPrioridad(), // Aquí ya aprovechamos la prioridad que añadimos antes
                $t->getFechaLimite()?->format('Y-m-d') ?? 'N/A',
                $t->getFechaCreacion()->format('Y-m-d H:i')
            ]);
        }

        // 5. Volvemos al principio del archivo y leemos el contenido
        rewind($archivo);
        $contenido = stream_get_contents($archivo);
        fclose($archivo);

        // 6. Creamos la respuesta con las cabeceras para que el navegador descargue el archivo
        $response = new \Symfony\Component\HttpFoundation\Response($contenido);
        $response->headers->set('Content-Type', 'text/csv; charset=utf-8');
        $response->headers->set('Content-Disposition', 'attachment; filename="mis_tareas.csv"');

        return $response;
    }

    #[Route('/stats', name: 'api_tasks_stats', methods: ['GET'])]
    public function getStats(Request $request): JsonResponse
    {
        $usuario = $this->getUser();
        $usuarioId = $usuario?->getId() ?? (int) $request->query->get('usuarioId', 1);

        $stats = $this->tareaRepository->getEstadisticas($usuarioId);

        return $this->json($stats);
    }
}
