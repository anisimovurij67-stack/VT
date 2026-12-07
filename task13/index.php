<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Добавление новой книги
    if (isset($_POST['add_book'])) {
        $title = trim($_POST['title'] ?? '');
        $author = trim($_POST['author'] ?? '');

        if ($title !== '' && $author !== '') {
            $stmt = $pdo->prepare("INSERT INTO books (title, author, taken_by) VALUES (:title, :author, NULL)");
            $stmt->execute([
                ':title' => $title,
                ':author' => $author
            ]);
        }
    }

    // Выдача книги
    if (isset($_POST['issue_book'])) {
        $id = (int)($_POST['book_id'] ?? 0);
        $taken_by = trim($_POST['taken_by'] ?? '');

        if ($id > 0 && $taken_by !== '') {
            $stmt = $pdo->prepare("UPDATE books SET taken_by = :taken_by WHERE id = :id");
            $stmt->execute([
                ':taken_by' => $taken_by,
                ':id' => $id
            ]);
        }
    }

    // Возврат книги
    if (isset($_POST['return_book'])) {
        $id = (int)($_POST['book_id'] ?? 0);

        if ($id > 0) {
            $stmt = $pdo->prepare("UPDATE books SET taken_by = NULL WHERE id = :id");
            $stmt->execute([':id' => $id]);
        }
    }

    header("Location: " . $_SERVER['PHP_SELF']);
    exit;
}

$stmt = $pdo->query("SELECT * FROM books ORDER BY id DESC");
$books = $stmt->fetchAll();
?>
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Библиотека</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-light">

<div class="container py-5">
    <h1 class="mb-4 fw-bold">📚 Библиотека</h1>

    <div class="card mb-4 shadow-sm">
        <div class="card-body">
            <form method="POST" class="row g-2">
                <div class="col-md-5">
                    <input type="text" name="title" class="form-control" placeholder="Название" required>
                </div>
                <div class="col-md-5">
                    <input type="text" name="author" class="form-control" placeholder="Автор" required>
                </div>
                <div class="col-md-2 d-grid">
                    <button type="submit" name="add_book" class="btn btn-primary">Добавить</button>
                </div>
            </form>
        </div>
    </div>

    <div class="table-responsive shadow-sm rounded">
        <table class="table table-hover align-middle bg-white mb-0">
            <thead class="table-dark">
                <tr>
                    <th>Название</th>
                    <th>Автор</th>
                    <th>Статус</th>
                    <th style="width: 35%;">Действие</th>
                </tr>
            </thead>
            <tbody>
                <?php if (empty($books)): ?>
                    <tr>
                        <td colspan="4" class="text-center text-muted py-4">В библиотеке пока нет книг</td>
                    </tr>
                <?php else: ?>
                    <?php foreach ($books as $book): ?>
                        <tr>
                            <td><?= htmlspecialchars($book['title']) ?></td>
                            <td><?= htmlspecialchars($book['author']) ?></td>
                            <td>
                                <?php if ($book['taken_by']): ?>
                                    <span class="badge bg-danger rounded-pill">У <?= htmlspecialchars($book['taken_by']) ?></span>
                                <?php else: ?>
                                    <span class="badge bg-success rounded-pill">Свободна</span>
                                <?php endif; ?>
                            </td>
                            <td>
                                <?php if ($book['taken_by']): ?>
                                    <form method="POST" class="m-0">
                                        <input type="hidden" name="book_id" value="<?= $book['id'] ?>">
                                        <button type="submit" name="return_book" class="btn btn-outline-success btn-sm">Вернуть</button>
                                    </form>
                                <?php else: ?>
                                    <form method="POST" class="d-flex gap-2 m-0">
                                        <input type="hidden" name="book_id" value="<?= $book['id'] ?>">
                                        <input type="text" name="taken_by" class="form-control form-control-sm" placeholder="Кто взял" required>
                                        <button type="submit" name="issue_book" class="btn btn-outline-primary btn-sm">Выдать</button>
                                    </form>
                                <?php endif; ?>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

</body>
</html>