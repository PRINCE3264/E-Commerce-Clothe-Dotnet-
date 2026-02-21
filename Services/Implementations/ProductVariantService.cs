using Pandit.Models;
using Pandit.Repository.Interfaces;
using Pandit.Services.Interfaces;

namespace Pandit.Services.Implementations
{
    public class ProductVariantService : IProductVariantService
    {
        private readonly IProductVariantRepository _variantRepository;

        public ProductVariantService(IProductVariantRepository variantRepository)
        {
            _variantRepository = variantRepository;
        }

        public async Task<List<ProductVariant>> GetVariantsByProductIdAsync(int productId)
        {
            return await _variantRepository.GetAllByProductIdAsync(productId);
        }

        public async Task<ProductVariant?> GetByIdAsync(int id)
        {
            return await _variantRepository.GetByIdAsync(id);
        }

        public async Task CreateAsync(ProductVariant variant)
        {
            await _variantRepository.AddAsync(variant);
            await _variantRepository.SaveAsync();
        }

        public async Task UpdateAsync(ProductVariant variant)
        {
            await _variantRepository.UpdateAsync(variant);
            await _variantRepository.SaveAsync();
        }

        public async Task DeleteAsync(int id)
        {
            var variant = await _variantRepository.GetByIdAsync(id);
            if (variant != null)
            {
                await _variantRepository.DeleteAsync(variant);
                await _variantRepository.SaveAsync();
            }
        }
    }
}
