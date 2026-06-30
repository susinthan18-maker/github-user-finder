const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("click-button");

const profileContainer = document.getElementById("profile-container");
const errorContainer = document.getElementById("error-container");

const avatar = document.getElementById("profile-picture");
const nameElement = document.getElementById("profile-name");
const usernameElement = document.getElementById("profile-username");
const bioElement = document.getElementById("profile-bio");
const locationElement = document.getElementById("profile-location");
const joinedDateElement = document.getElementById("profile-join-date");

const profileLink = document.getElementById("profile-link");

const followers = document.getElementById("followers");
const following = document.getElementById("following");
const repos = document.getElementById("repos");

const companyElement = document.getElementById("company");
const blogElement = document.getElementById("blog");
const twitterElement = document.getElementById("twitter");
const reposContainer = document.getElementById("repos-container");

const companyContainer = document.getElementById("company-container");
const blogContainer = document.getElementById("blog-container");
const twitterContainer = document.getElementById("twitter-container");

searchBtn.addEventListener("click", searchUser);

searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        searchUser();
    }
});

async function searchUser() {
    const username = searchInput.value.trim();

    if (!username) {
        alert("Please enter a GitHub username");
        return;
    }

    try {
        profileContainer.classList.add("hidden");
        errorContainer.classList.add("hidden");

        const response = await fetch(`https://api.github.com/users/${username}`);

        if (!response.ok) {
            throw new Error("User not found");
        }

        const userData = await response.json();

        displayUserData(userData);
        fetchRepositories(userData.repos_url)

    } catch (error) {
        showError();
        console.error(error);
    }
}
async function fetchRepositories(reposURL){
    reposContainer.innerHTML='<div class="loading-repos">Loading repositories...</div>'

    try{
        const response=await fetch(reposURL +"?per_page=6");
        const repos=await response.json();
        displayRepos(repos);


    } catch(error){
        reposContainer.innerHTML=`<div class="no-repos">${error.message}</div>`;


    }
}

function displayRepos(repos){
    if (repos.length===0){
        reposContainer.innerHTML='<div class="no-repos">No repositories found</div>';
        return;
    }

    reposContainer.innerHTML=""
    repos.forEach(repo=>{
        const repoCard=document.createElement("div")
        repoCard.className="repo-card"

        const updatedAt=formatDate(repo.updated_at)

        repoCard.innerHTML = `
            <a href="${repo.html_url}" target="_blank" class="repo-name">
                <i class="fas fa-code-branch"></i> ${repo.name}
            </a>

            <p class="repo-description">
            ${repo.description || "No description available"}
            </p>

            <div class="repo-meta">
                ${
                    repo.language
                        ? `
                    <div class="repo-meta-item">
                        <i class="fas fa-circle"></i> ${repo.language}
                    </div>
                `
                    : ""
                }

                <div class="repo-meta-item">
                    <i class="fas fa-star"></i> ${repo.stargazers_count}
                </div>
                <div class="repo-meta-item">
                    <i class="fas fa-code-fork"></i> ${repo.forks_count}
                </div>

                <div class="repo-meta-item">
                    <i class="fas fa-history"></i> ${updatedAt}
                </div>
            </div>
        `;
        reposContainer.appendChild(repoCard);
    });
}

function displayUserData(user) {

    avatar.src = user.avatar_url;

    nameElement.textContent = user.name || user.login;
    usernameElement.textContent = `@${user.login}`;
    bioElement.textContent = user.bio || "No bio available";

    locationElement.textContent = user.location || "Not specified";

    joinedDateElement.textContent = formatDate(user.created_at);

    profileLink.href = user.html_url;

    followers.textContent = user.followers;
    following.textContent = user.following;
    repos.textContent = user.public_repos;

    companyElement.textContent = user.company || "Not specified";

    if (user.blog) {
        blogElement.textContent = user.blog;
        blogElement.href = user.blog.startsWith("http")
            ? user.blog
            : `https://${user.blog}`;
    } else {
        blogElement.textContent = "No Website";
        blogElement.href = "#";
    }

    if (user.twitter_username) {
        twitterElement.textContent = `@${user.twitter_username}`;
        twitterElement.href = `https://twitter.com/${user.twitter_username}`;
    } else {
        twitterElement.textContent = "No Twitter";
        twitterElement.href = "#";
    }

    profileContainer.classList.remove("hidden");
}

function showError() {
    errorContainer.classList.remove("hidden");
    profileContainer.classList.add("hidden");

    document.getElementById("error-message").textContent =
        "GitHub user not found!";
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}