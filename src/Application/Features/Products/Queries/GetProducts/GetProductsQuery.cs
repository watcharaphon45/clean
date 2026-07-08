using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using MediatR;

namespace Application.Features.Products.Queries.GetProducts;

public record GetProductsQuery : IRequest<IReadOnlyList<ProductDto>>;

public record ProductDto
{
    public Guid Id { get; init; }
    public string Name { get; init; } = string.Empty;
    public string Category { get; init; } = string.Empty;
    public decimal Price { get; init; }
    public int Stock { get; init; }
}

public class GetProductsQueryHandler : IRequestHandler<GetProductsQuery, IReadOnlyList<ProductDto>>
{
    public Task<IReadOnlyList<ProductDto>> Handle(GetProductsQuery request, CancellationToken cancellationToken)
    {
        // TODO: replace this mock with a real query over IApplicationDbContext once products are persisted.
        IReadOnlyList<ProductDto> products =
        [
            new() { Id = Guid.NewGuid(), Name = "Prenatal Multivitamin", Category = "Vitamins", Price = 890m, Stock = 128 },
            new() { Id = Guid.NewGuid(), Name = "Ovulation Predictor Kit", Category = "Test kits", Price = 1290m, Stock = 64 },
            new() { Id = Guid.NewGuid(), Name = "Fertility Support for Men", Category = "Supplements", Price = 1050m, Stock = 18 },
            new() { Id = Guid.NewGuid(), Name = "Folic Acid 400mcg", Category = "Vitamins", Price = 320m, Stock = 240 },
            new() { Id = Guid.NewGuid(), Name = "Pregnancy Test Strips", Category = "Test kits", Price = 250m, Stock = 0 },
            new() { Id = Guid.NewGuid(), Name = "CoQ10 200mg", Category = "Supplements", Price = 1480m, Stock = 12 },
            new() { Id = Guid.NewGuid(), Name = "Omega-3 DHA", Category = "Supplements", Price = 760m, Stock = 96 },
            new() { Id = Guid.NewGuid(), Name = "Iron + Vitamin C", Category = "Vitamins", Price = 410m, Stock = 8 },
            new() { Id = Guid.NewGuid(), Name = "Basal Thermometer", Category = "Test kits", Price = 590m, Stock = 0 },
            new() { Id = Guid.NewGuid(), Name = "Vitamin D3 2000IU", Category = "Vitamins", Price = 350m, Stock = 175 },
            new() { Id = Guid.NewGuid(), Name = "Myo-Inositol Powder", Category = "Supplements", Price = 990m, Stock = 31 },
            new() { Id = Guid.NewGuid(), Name = "hCG Test Cassette", Category = "Test kits", Price = 180m, Stock = 5 },
        ];

        return Task.FromResult(products);
    }
}
