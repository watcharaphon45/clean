using Application.Common.Constants;
using Domain.Constants;
using FluentValidation;

namespace Application.Features.Products.Commands.CreateProduct;

public class CreateProductCommandValidator : AbstractValidator<CreateProductCommand>
{
    public CreateProductCommandValidator()
    {
        RuleFor(v => v.Name)
            .MaximumLength(ProductConstants.MaxNameLength)
            .NotEmpty();

        RuleFor(v => v.Price)
            .GreaterThan(0)
            .WithMessage(ErrorMessages.PriceMustBeGreaterThanZero);
    }
}
