using System;
using Domain.Common;
using Domain.Constants;

namespace Domain.Entities;

public class Product : BaseAuditableEntity
{
    public string Name { get; private set; } = string.Empty;
    public decimal Price { get; private set; }
    public string? Description { get; private set; }

    // Required by EF Core
    private Product() { }

    private Product(string name, decimal price, string? description)
    {
        Name = name;
        Price = price;
        Description = description;
    }

    public static Product Create(string name, decimal price, string? description)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Product name is required.", nameof(name));

        if (name.Length > ProductConstants.MaxNameLength)
            throw new ArgumentException(
                $"Product name must not exceed {ProductConstants.MaxNameLength} characters.", nameof(name));

        if (price <= 0)
            throw new ArgumentOutOfRangeException(nameof(price), "Product price must be greater than zero.");

        return new Product(name, price, description);
    }
}
