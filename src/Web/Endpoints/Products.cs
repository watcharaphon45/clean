using System.Threading.Tasks;
using Application.Features.Products.Commands.CreateProduct;
using Application.Features.Products.Queries.GetProducts;
using MediatR;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Routing;
using Web.Infrastructure;

namespace Web.Endpoints;

public class Products : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet(ApiRoutes.Products, GetProducts)
            .WithName("GetProducts")
            .WithTags("Products");

        app.MapPost(ApiRoutes.Products, CreateProduct)
            .WithName("CreateProduct")
            .WithTags("Products");
    }

    private static async Task<IResult> GetProducts(ISender sender)
    {
        var products = await sender.Send(new GetProductsQuery());
        return Results.Ok(products);
    }

    private static async Task<IResult> CreateProduct(ISender sender, [FromBody] CreateProductCommand command)
    {
        var id = await sender.Send(command);
        return Results.Created($"{ApiRoutes.Products}/{id}", id);
    }
}
