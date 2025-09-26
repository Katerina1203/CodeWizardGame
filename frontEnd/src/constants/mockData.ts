export const mockData = {
    user: {
        name: "John Doe",
        email: "john.doe@example.com",
        password: "password",
        role: "admin",
        level: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
    },
    npcs: [
        {
            name: "Princess",
            sprite: "princess",
            description: "A friendly princess",
            location: {x: 960, y: 540},
            type: "npc",
            dialog: [
                {
                    text: "Hello, how are you?",
                    options: [
                        {text: "Hello", action: "greet"},
                        {text: "Goodbye", action: "bye"},
                    ],
                }
            ],
            quest: {
                name: "Quest 1",
                title: "The Sum of Two Numbers",
                dialogText: "Hey there, Can you help me with something? I have so many cookies and so many chocolate chips, but i can't combine them. Can you craft me a spell that combines them?",
                description: "Write a function that returns the sum of two numbers. The function should take two arguments, a and b, and return the sum of the two numbers.",
                assignment: ` 
                // Write a function that returns the sum of two numbers
                function sum(a, b) {
                    // write your code here
                }
                `,
                type: "quest",
            }
        }
    ]

}