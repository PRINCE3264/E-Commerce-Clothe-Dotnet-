$(document).ready(function () {
    const apiBase = '/api/admin/blogs';
    const $tableBody = $('#blogTableBody');
    const $emptyState = $('#blogEmptyState');
    const $blogForm = $('#blogForm');
    const $blogModal = new bootstrap.Modal(document.getElementById('blogModal'));

    // Load Blogs
    function loadBlogs() {
        const category = $('#categoryFilter').val();
        const search = $('#blogSearch').val().toLowerCase();

        $.get(apiBase, function (response) {
            let blogs = response.data;

            // Client side filtering for demo, though better done on server
            if (category) blogs = blogs.filter(b => b.category === category);
            if (search) blogs = blogs.filter(b => b.title.toLowerCase().includes(search));

            renderBlogs(blogs);
        });
    }

    function renderBlogs(blogs) {
        $tableBody.empty();
        if (blogs.length === 0) {
            $emptyState.removeClass('d-none');
            return;
        }
        $emptyState.addClass('d-none');

        blogs.forEach(blog => {
            const date = new Date(blog.createdAt).toLocaleDateString('en-US', {
                day: 'numeric', month: 'short', year: 'numeric'
            });

            const tr = `
                <tr>
                    <td class="ps-4">
                        <img src="${blog.imageUrl || 'https://via.placeholder.com/100x60'}" 
                             class="rounded shadow-sm" style="width: 80px; height: 50px; object-fit: cover;">
                    </td>
                    <td>
                        <div class="fw-bold text-dark">${blog.title}</div>
                        <div class="text-muted small text-truncate" style="max-width: 300px;">${blog.description}</div>
                    </td>
                    <td><span class="badge bg-light text-primary border-0 rounded-pill px-3">${blog.category}</span></td>
                    <td><span class="text-muted small">${date}</span></td>
                    <td>
                        <span class="badge ${blog.isActive ? 'bg-success-soft text-success' : 'bg-warning-soft text-warning'} rounded-pill">
                            ${blog.isActive ? 'Published' : 'Draft'}
                        </span>
                    </td>
                    <td class="text-end pe-4">
                        <div class="btn-group">
                            <button class="btn btn-sm btn-light rounded-pill me-2 edit-blog" data-id="${blog.id}">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-danger rounded-pill delete-blog" data-id="${blog.id}">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
            $tableBody.append(tr);
        });
    }

    // Modal Handling
    $('#addBlogBtn').click(function () {
        $('#blogForm')[0].reset();
        $('#blogId').val('');
        $('#blogModalTitle').text('Add Blog Post');
        $('#imagePreview').addClass('d-none');
    });

    // Save Handling
    $blogForm.on('submit', function (e) {
        e.preventDefault();
        const id = $('#blogId').val();
        const data = {
            title: $('#blogTitle').val(),
            description: $('#blogDescription').val(),
            content: $('#blogContent').val(),
            author: $('#blogAuthor').val(),
            category: $('#blogCategory').val(),
            imageUrl: $('#blogImageUrl').val(),
            isActive: $('#blogIsActive').is(':checked')
        };

        const method = id ? 'PUT' : 'POST';
        const url = id ? `${apiBase}/${id}` : apiBase;

        $.ajax({
            url: url,
            method: method,
            contentType: 'application/json',
            data: JSON.stringify(data),
            success: function () {
                $blogModal.hide();
                loadBlogs();
                alert('Blog saved successfully!');
            },
            error: function (xhr) {
                alert('Error saving blog: ' + xhr.responseText);
            }
        });
    });

    // Edit Handling
    $(document).on('click', '.edit-blog', function () {
        const id = $(this).data('id');
        $.get(`${apiBase}/${id}`, function (response) {
            const b = response.data;
            $('#blogId').val(b.id);
            $('#blogTitle').val(b.title);
            $('#blogDescription').val(b.description);
            $('#blogContent').val(b.content);
            $('#blogAuthor').val(b.author);
            $('#blogCategory').val(b.category);
            $('#blogImageUrl').val(b.imageUrl);
            $('#blogIsActive').prop('checked', b.isActive);

            if (b.imageUrl) {
                $('#imagePreview').removeClass('d-none').find('img').attr('src', b.imageUrl);
            }

            $('#blogModalTitle').text('Edit Blog Post');
            $blogModal.show();
        });
    });

    // Delete Handling
    $(document).on('click', '.delete-blog', function () {
        if (!confirm('Are you sure you want to delete this post?')) return;
        const id = $(this).data('id');
        $.ajax({
            url: `${apiBase}/${id}`,
            method: 'DELETE',
            success: function () {
                loadBlogs();
            }
        });
    });

    // Live filtering
    $('#blogSearch, #categoryFilter').on('input change', loadBlogs);
    $('#refreshBlogs').click(loadBlogs);
    $('#blogImageUrl').on('input', function () {
        const val = $(this).val();
        if (val) {
            $('#imagePreview').removeClass('d-none').find('img').attr('src', val);
        } else {
            $('#imagePreview').addClass('d-none');
        }
    });

    loadBlogs();
});
