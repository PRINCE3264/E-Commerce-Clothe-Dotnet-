using Pandit.Models;

namespace Pandit.Repository.Interfaces
{
    public interface IProductVariantRepository
    {
        Task<List<ProductVariant>> GetAllByProductIdAsync(int productId);
        Task<ProductVariant?> GetByIdAsync(int id);
        Task AddAsync(ProductVariant variant);
        Task UpdateAsync(ProductVariant variant);
        Task DeleteAsync(ProductVariant variant);
        Task SaveAsync();
    }
}
