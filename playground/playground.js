// Type anything you want in here. The game never loads this file.
// Open playground.html in a browser to run it. Anything you print shows up on the page.

print("Hello from the playground!");

// --- variables ---
let startYear = 1975;
let endYear = 1983;
print("The story covers " + (endYear - startYear) + " years.");

// --- a list (array) ---
let chapters = ["The Mountains", "The Escape", "The River", "The Camp", "America"];
print("There are " + chapters.length + " chapters. The first one is " + chapters[0] + ".");

// --- a loop ---
for (let i = 0; i < chapters.length; i++) {
  print("Chapter " + (i + 1) + ": " + chapters[i]);
}

// --- a function ---
function yearsAgo(year) {
  return new Date().getFullYear() - year;
}
print("The war in Laos ended " + yearsAgo(1975) + " years ago.");

// --- an object ---
let camp = { name: "Ban Vinai", opened: 1975, closed: 1992, peakPeople: 40000 };
print(camp.name + " was open for " + (camp.closed - camp.opened) + " years.");

// --- if / else ---
let peopleInClass = 30;
if (camp.peakPeople > peopleInClass * 1000) {
  print("At its biggest, Ban Vinai held more people than 1,000 classes like ours.");
} else {
  print("Ban Vinai was smaller than 1,000 classes like ours.");
}

// --- try it yourself ---
// 1. Add "Thailand" to a new list called countries and print it.
// 2. Write a function that takes a name and prints "Hi, <name>!"
// 3. Loop from 1 to 10 and print only the even numbers.
