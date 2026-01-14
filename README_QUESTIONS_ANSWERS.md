1. How can you ensure graph schema types and typescript types match?

   > We can use codegen tools to automatically generate our typescript types to match our GraphQL schema. The downside to that is your developers aren't writing the types themself, so they may be less familiar with them at first. However, that shouldn't last long and is a minor issue. Developers can also do it manually, but we will need to be very attentive to things like optional fields versus required fields. I show an example of the auto generated types from my address.graphql and schema.graphql merged into a single file at this website, https://transform.tools/graphql-to-typescript. In a production level application, I would use packages designed to do the same thing so its contained within the project.

2. How can you return a consistent user friendly error message for all resolvers?

   > We should align as a team on error message formatting and decide what's best for the specific application. That usually involves consistent client-centric error messages. Technically, we can enforce this by centralizing error mapping/formatting in middleware (i.e., Envelop life cycle plugins come to mind), so that resolvers throw domains errors and a single formatter converts them into a consistent response format.

3. How would you nest this address object inside a larger schema object containing other elements specific to a user?

   > We could place the Address type as a field on the User type. If the application has a User type in the address resolver, we can add an `address` resolver under it, and use that as a way to expose properties of said type.

4. How can you make sure you are not duplicating an implementation in every resolver? Tip: read about envelop in the resources below
   > Envelop exposes life cycle methods that create a centralized way of handling repetitive (usually non-business) logic. That could be things like logging, error formatting, and response metadata. We can access things like context and extendContext in the life cycle plguins too, making them very powerful.
