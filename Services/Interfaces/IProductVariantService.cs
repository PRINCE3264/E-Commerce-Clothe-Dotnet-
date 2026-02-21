using Pandit.Models;

namespace Pandit.Services.Interfaces
{
    public interface IProductVariantService
    {
        Task<List<ProductVariant>> GetVariantsByProductIdAsync(int productId);
        Task<ProductVariant?> GetByIdAsync(int id);
        Task CreateAsync(ProductVariant variant);
        Task UpdateAsync(ProductVariant variant);
        Task DeleteAsync(int id);
    }
}
