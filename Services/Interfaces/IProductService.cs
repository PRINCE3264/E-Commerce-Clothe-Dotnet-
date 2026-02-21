using Pandit.Models;

public interface IProductService
{
    // USER + ADMIN (READ)
    Task<List<Product>> GetAllAsync();
    Task<Product?> GetByIdAsync(int id);

    // ADMIN (WRITE)
    Task CreateAsync(Product product);
    Task UpdateAsync(Product product);
    Task DeleteAsync(int id);


    Task SoftDeleteAsync(int id);
    Task GetProductDetails(int id);
}
