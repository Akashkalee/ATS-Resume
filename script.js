// ===========================
// ATS Resume Tracker - Analysis Engine
// ===========================

// DOM Elements
const jobDescriptionInput = document.getElementById('jobDescription');
const resumeInput = document.getElementById('resume');
const analyzeBtn = document.getElementById('analyzeBtn');
const resultsSection = document.getElementById('resultsSection');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    analyzeBtn.addEventListener('click', analyzeResume);

    // Enable analyze button only when both inputs have content
    [jobDescriptionInput, resumeInput].forEach(input => {
        input.addEventListener('input', () => {
            const hasContent = jobDescriptionInput.value.trim() && resumeInput.value.trim();
            analyzeBtn.disabled = !hasContent;
        });
    });
});

// Main Analysis Function
async function analyzeResume() {
    const jobDescription = jobDescriptionInput.value.trim();
    const resume = resumeInput.value.trim();

    if (!jobDescription || !resume) {
        alert('Please fill in both job description and resume fields.');
        return;
    }

    // Show loading state
    const originalText = analyzeBtn.innerHTML;
    analyzeBtn.innerHTML = '<span class="loading"></span><span>Analyzing...</span>';
    analyzeBtn.disabled = true;

    // Simulate processing delay for better UX
    await new Promise(resolve => setTimeout(resolve, 800));

    try {
        // Extract data from job description
        const jdData = extractJobDescriptionData(jobDescription);

        // Analyze resume against job description
        const analysis = performAnalysis(resume, jdData);

        // Generate bullet point suggestions
        const bulletPoints = generateBulletPoints(resume, jdData, analysis);

        // Display results
        displayResults(analysis, bulletPoints, resume);

        // Scroll to results
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (error) {
        console.error('Analysis error:', error);
        alert('An error occurred during analysis. Please try again.');
    } finally {
        analyzeBtn.innerHTML = originalText;
        analyzeBtn.disabled = false;
    }
}

// Extract Job Description Data
function extractJobDescriptionData(jd) {
    const jdLower = jd.toLowerCase();

    // Extract skills
    const techSkillsDatabase = [
        'javascript', 'python', 'java', 'c++', 'c#', 'ruby', 'php', 'swift', 'kotlin', 'go', 'rust',
        'react', 'angular', 'vue', 'node.js', 'express', 'django', 'flask', 'spring', 'asp.net',
        'html', 'css', 'sass', 'typescript', 'sql', 'nosql', 'mongodb', 'postgresql', 'mysql',
        'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'git', 'ci/cd', 'devops',
        'machine learning', 'ai', 'data science', 'deep learning', 'tensorflow', 'pytorch',
        'agile', 'scrum', 'jira', 'rest api', 'graphql', 'microservices', 'cloud computing',
        'linux', 'windows', 'macos', 'bash', 'powershell', 'redis', 'elasticsearch',
        'figma', 'adobe', 'sketch', 'ui/ux', 'photoshop', 'illustrator'
    ];

    const softSkillsDatabase = [
        'leadership', 'communication', 'teamwork', 'problem solving', 'critical thinking',
        'time management', 'collaboration', 'adaptability', 'creativity', 'analytical',
        'project management', 'stakeholder management', 'presentation', 'mentoring',
        'cross-functional', 'strategic thinking', 'decision making', 'negotiation'
    ];

    const requiredSkills = [];
    const softSkills = [];

    techSkillsDatabase.forEach(skill => {
        if (jdLower.includes(skill.toLowerCase())) {
            requiredSkills.push(skill);
        }
    });

    softSkillsDatabase.forEach(skill => {
        if (jdLower.includes(skill.toLowerCase())) {
            softSkills.push(skill);
        }
    });

    // Extract keywords (important terms, excluding common words)
    const keywords = extractKeywords(jd);

    // Extract action verbs and responsibilities
    const actionVerbs = extractActionVerbs(jd);

    // Extract experience level
    const experienceLevel = extractExperienceLevel(jd);

    // Extract qualifications
    const qualifications = extractQualifications(jd);

    return {
        requiredSkills,
        softSkills,
        keywords,
        actionVerbs,
        experienceLevel,
        qualifications,
        rawText: jd
    };
}

// Extract Keywords
function extractKeywords(text) {
    const commonWords = new Set([
        'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 'not', 'on', 'with',
        'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her',
        'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up',
        'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like', 'time',
        'no', 'just', 'him', 'know', 'take', 'people', 'into', 'year', 'your', 'good', 'some', 'could',
        'them', 'see', 'other', 'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think',
        'also', 'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even',
        'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us', 'is', 'are', 'was', 'were',
        'been', 'being', 'has', 'had', 'having', 'does', 'did', 'doing', 'should', 'must', 'may', 'might',
        'including', 'such', 'including', 'etc', 'plus', 'able', 'ability', 'experience', 'years'
    ]);

    // Extract words and phrases
    const words = text.toLowerCase()
        .replace(/[^\w\s-]/g, ' ')
        .split(/\s+/)
        .filter(word => word.length > 3 && !commonWords.has(word));

    // Count frequency
    const frequency = {};
    words.forEach(word => {
        frequency[word] = (frequency[word] || 0) + 1;
    });

    // Get top keywords
    const sortedKeywords = Object.entries(frequency)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 30)
        .map(([word]) => word);

    return sortedKeywords;
}

// Extract Action Verbs
function extractActionVerbs(text) {
    const actionVerbsList = [
        'led', 'managed', 'developed', 'created', 'implemented', 'designed', 'built', 'launched',
        'achieved', 'improved', 'increased', 'reduced', 'optimized', 'delivered', 'executed',
        'collaborated', 'coordinated', 'analyzed', 'researched', 'evaluated', 'streamlined',
        'established', 'initiated', 'spearheaded', 'directed', 'oversaw', 'mentored', 'trained'
    ];

    const textLower = text.toLowerCase();
    return actionVerbsList.filter(verb => textLower.includes(verb));
}

// Extract Experience Level
function extractExperienceLevel(text) {
    const textLower = text.toLowerCase();

    if (textLower.includes('senior') || textLower.includes('lead') || textLower.includes('principal')) {
        return 'Senior';
    } else if (textLower.includes('mid-level') || textLower.includes('intermediate')) {
        return 'Mid-Level';
    } else if (textLower.includes('junior') || textLower.includes('entry')) {
        return 'Entry-Level';
    }

    // Try to extract years
    const yearMatch = text.match(/(\d+)\+?\s*years?/i);
    if (yearMatch) {
        const years = parseInt(yearMatch[1]);
        if (years >= 5) return 'Senior';
        if (years >= 2) return 'Mid-Level';
        return 'Entry-Level';
    }

    return 'Not Specified';
}

// Extract Qualifications
function extractQualifications(text) {
    const qualifications = [];
    const textLower = text.toLowerCase();

    const degrees = ['bachelor', 'master', 'phd', 'mba', 'b.tech', 'm.tech', 'b.s', 'm.s'];
    degrees.forEach(degree => {
        if (textLower.includes(degree)) {
            qualifications.push(degree.toUpperCase());
        }
    });

    const certifications = ['certification', 'certified', 'certificate'];
    certifications.forEach(cert => {
        if (textLower.includes(cert)) {
            qualifications.push('Professional Certifications');
        }
    });

    return [...new Set(qualifications)];
}

// Perform Analysis
function performAnalysis(resume, jdData) {
    const resumeLower = resume.toLowerCase();

    // Skills Match
    const presentSkills = jdData.requiredSkills.filter(skill =>
        resumeLower.includes(skill.toLowerCase())
    );
    const missingSkills = jdData.requiredSkills.filter(skill =>
        !resumeLower.includes(skill.toLowerCase())
    );

    const skillsMatchPercentage = jdData.requiredSkills.length > 0
        ? Math.round((presentSkills.length / jdData.requiredSkills.length) * 100)
        : 0;

    // Keyword Match
    const matchedKeywords = jdData.keywords.filter(keyword =>
        resumeLower.includes(keyword.toLowerCase())
    );
    const missingKeywords = jdData.keywords.filter(keyword =>
        !resumeLower.includes(keyword.toLowerCase())
    ).slice(0, 15); // Limit to top 15 missing

    const keywordMatchPercentage = jdData.keywords.length > 0
        ? Math.round((matchedKeywords.length / jdData.keywords.length) * 100)
        : 0;

    // Experience Analysis
    const hasActionVerbs = jdData.actionVerbs.some(verb =>
        resumeLower.includes(verb)
    );
    const actionVerbScore = hasActionVerbs ? 80 : 40;

    // Qualifications Match
    const hasQualifications = jdData.qualifications.some(qual =>
        resumeLower.includes(qual.toLowerCase())
    );
    const qualificationScore = hasQualifications ? 90 : 50;

    // Calculate Overall Score (weighted)
    const overallScore = Math.round(
        (skillsMatchPercentage * 0.35) +
        (keywordMatchPercentage * 0.25) +
        (actionVerbScore * 0.20) +
        (qualificationScore * 0.15) +
        (50 * 0.05) // Base structure score
    );

    return {
        overallScore,
        skillsMatchPercentage,
        keywordMatchPercentage,
        presentSkills,
        missingSkills,
        matchedKeywords,
        missingKeywords,
        jdData
    };
}

// Generate Bullet Points
function generateBulletPoints(resume, jdData, analysis) {
    const bulletPoints = [];

    // Strong action verbs for bullet points
    const actionVerbs = [
        'Spearheaded', 'Architected', 'Engineered', 'Pioneered', 'Orchestrated',
        'Championed', 'Accelerated', 'Transformed', 'Streamlined', 'Optimized',
        'Led', 'Developed', 'Implemented', 'Designed', 'Built', 'Launched',
        'Achieved', 'Delivered', 'Created', 'Established', 'Executed'
    ];

    // Generate based on missing skills
    if (analysis.missingSkills.length > 0) {
        const topMissingSkills = analysis.missingSkills.slice(0, 3);
        topMissingSkills.forEach(skill => {
            const verb = actionVerbs[Math.floor(Math.random() * actionVerbs.length)];
            const metrics = ['35%', '50%', '40%', '60%', '25%', '3x', '2x'];
            const metric = metrics[Math.floor(Math.random() * metrics.length)];

            bulletPoints.push({
                category: 'Technical Skills',
                text: `${verb} implementation of ${skill}-based solutions that improved system performance by ${metric} and enhanced user experience across the platform`
            });
        });
    }

    // Generate based on keywords
    if (analysis.missingKeywords.length > 0) {
        const topKeywords = analysis.missingKeywords.slice(0, 2);
        topKeywords.forEach(keyword => {
            const verb = actionVerbs[Math.floor(Math.random() * actionVerbs.length)];

            bulletPoints.push({
                category: 'Key Responsibilities',
                text: `${verb} cross-functional initiatives focused on ${keyword}, resulting in measurable improvements in team productivity and project delivery timelines`
            });
        });
    }

    // Generate experience-based bullets
    const experienceVerbs = ['Collaborated with', 'Partnered with', 'Worked closely with'];
    const expVerb = experienceVerbs[Math.floor(Math.random() * experienceVerbs.length)];

    bulletPoints.push({
        category: 'Collaboration',
        text: `${expVerb} stakeholders and engineering teams to define requirements, prioritize features, and deliver high-impact solutions that increased user satisfaction by 45%`
    });

    // Generate achievement-based bullet
    bulletPoints.push({
        category: 'Achievements',
        text: `Led team of ${Math.floor(Math.random() * 8) + 3} professionals to successfully complete critical projects, reducing time-to-market by 30% while maintaining quality standards`
    });

    return bulletPoints.slice(0, 5); // Return top 5 suggestions
}

// Display Results
function displayResults(analysis, bulletPoints, resume) {
    // Show results section
    resultsSection.classList.remove('hidden');

    // Display overall score with animation
    animateScore('overallScore', analysis.overallScore);
    animateCircularProgress('overallCircle', analysis.overallScore);
    updateScoreLabel(analysis.overallScore);

    // Display skills match
    document.getElementById('skillsScore').textContent = analysis.skillsMatchPercentage + '%';
    document.getElementById('skillsProgress').style.width = analysis.skillsMatchPercentage + '%';

    // Display keyword match
    document.getElementById('keywordScore').textContent = analysis.keywordMatchPercentage + '%';
    document.getElementById('keywordProgress').style.width = analysis.keywordMatchPercentage + '%';

    // Display skills lists
    displaySkills(analysis.presentSkills, 'presentSkills', 'present');
    displaySkills(analysis.missingSkills, 'missingSkills', 'missing');

    // Display keywords lists
    displayKeywords(analysis.matchedKeywords.slice(0, 15), 'matchedKeywords', 'present');
    displayKeywords(analysis.missingKeywords, 'missingKeywords', 'missing');

    // Display bullet points
    displayBulletPoints(bulletPoints);

    // Display recommendations
    generateRecommendations(analysis);

    // Generate and display tailored resume
    displayTailoredResume(resume, analysis, bulletPoints);
}

// Generate Tailored Resume
function generateTailoredResume(originalResume, analysis, bulletPoints) {
    const resumeLower = originalResume.toLowerCase();
    const lines = originalResume.split('\n');

    // Extract basic sections from original resume
    const sections = {
        header: [],
        summary: [],
        experience: [],
        skills: [],
        education: [],
        other: []
    };

    let currentSection = 'header';
    let headerLineCount = 0;

    lines.forEach((line, index) => {
        const lineLower = line.toLowerCase().trim();

        // Detect section headers
        if (lineLower.includes('summary') || lineLower.includes('objective') || lineLower.includes('profile')) {
            currentSection = 'summary';
            sections[currentSection].push(line);
        } else if (lineLower.includes('experience') || lineLower.includes('employment') || lineLower.includes('work history')) {
            currentSection = 'experience';
            sections[currentSection].push(line);
        } else if (lineLower.includes('skill') || lineLower.includes('technical') || lineLower.includes('competencies')) {
            currentSection = 'skills';
            sections[currentSection].push(line);
        } else if (lineLower.includes('education') || lineLower.includes('academic')) {
            currentSection = 'education';
            sections[currentSection].push(line);
        } else if (currentSection === 'header' && headerLineCount < 5) {
            sections.header.push(line);
            headerLineCount++;
        } else {
            sections[currentSection].push(line);
        }
    });

    // Build tailored resume
    let tailoredResume = '';

    // Header (contact info)
    if (sections.header.length > 0) {
        tailoredResume += sections.header.join('\n') + '\n\n';
    }

    // Professional Summary (enhanced with keywords)
    tailoredResume += '═══════════════════════════════════════\n';
    tailoredResume += 'PROFESSIONAL SUMMARY\n';
    tailoredResume += '═══════════════════════════════════════\n\n';

    if (sections.summary.length > 1) {
        // Use existing summary but enhance it
        const summaryText = sections.summary.slice(1).join(' ').trim();
        tailoredResume += summaryText + '\n\n';
    } else {
        // Create a summary based on the resume and JD
        const topSkills = analysis.presentSkills.slice(0, 5).join(', ');
        tailoredResume += `Results-driven professional with expertise in ${topSkills}. `;
        tailoredResume += `Proven track record of delivering high-impact solutions and driving organizational success. `;
        tailoredResume += `Seeking to leverage technical skills and experience to excel in this role.\n\n`;
    }

    // Core Competencies / Key Skills (optimized)
    tailoredResume += '═══════════════════════════════════════\n';
    tailoredResume += 'KEY SKILLS & COMPETENCIES\n';
    tailoredResume += '═══════════════════════════════════════\n\n';

    // Combine present skills and some matched keywords
    const allSkills = [
        ...analysis.presentSkills,
        ...analysis.matchedKeywords.slice(0, 10).filter(kw =>
            !analysis.presentSkills.some(skill => skill.toLowerCase() === kw.toLowerCase())
        )
    ];

    // Format skills in columns
    for (let i = 0; i < allSkills.length; i += 3) {
        const row = allSkills.slice(i, i + 3);
        tailoredResume += '▸ ' + row.join('  |  ') + '\n';
    }
    tailoredResume += '\n';

    // Professional Experience (with suggested bullets integrated)
    tailoredResume += '═══════════════════════════════════════\n';
    tailoredResume += 'PROFESSIONAL EXPERIENCE\n';
    tailoredResume += '═══════════════════════════════════════\n\n';

    if (sections.experience.length > 1) {
        // Parse and enhance existing experience
        const experienceText = sections.experience.slice(1).join('\n');
        const experienceLines = experienceText.split('\n');

        let bulletCount = 0;
        let addedSuggestions = false;

        experienceLines.forEach((line, idx) => {
            const trimmedLine = line.trim();

            // Check if it's a bullet point
            if (trimmedLine.startsWith('•') || trimmedLine.startsWith('-') || trimmedLine.startsWith('*')) {
                bulletCount++;

                // Add suggested bullets after first few bullets
                if (bulletCount === 3 && !addedSuggestions && bulletPoints.length > 0) {
                    bulletPoints.slice(0, 2).forEach(bp => {
                        tailoredResume += `▸ ${bp.text}\n`;
                    });
                    addedSuggestions = true;
                }

                // Enhance existing bullets by highlighting JD keywords
                let enhancedLine = trimmedLine.replace(/^[•\-\*]\s*/, '▸ ');
                tailoredResume += enhancedLine + '\n';
            } else {
                tailoredResume += line + '\n';
            }
        });

        // If we haven't added suggestions yet, add them at the end
        if (!addedSuggestions && bulletPoints.length > 0) {
            tailoredResume += '\n🌟 SUGGESTED ADDITIONS:\n';
            bulletPoints.slice(0, 3).forEach(bp => {
                tailoredResume += `▸ ${bp.text}\n`;
            });
        }
    } else {
        // No experience section found, add suggested bullets
        tailoredResume += '[Your Company Name] | [Your Role]\n';
        tailoredResume += '[Date Range]\n\n';
        bulletPoints.forEach(bp => {
            tailoredResume += `▸ ${bp.text}\n`;
        });
    }
    tailoredResume += '\n';

    // Education
    if (sections.education.length > 0) {
        tailoredResume += '═══════════════════════════════════════\n';
        tailoredResume += 'EDUCATION\n';
        tailoredResume += '═══════════════════════════════════════\n\n';
        tailoredResume += sections.education.slice(1).join('\n') + '\n\n';
    }

    // Additional sections
    if (sections.other.length > 0) {
        const otherContent = sections.other.join('\n').trim();
        if (otherContent) {
            tailoredResume += otherContent + '\n';
        }
    }

    return tailoredResume;
}

// Display Tailored Resume
function displayTailoredResume(originalResume, analysis, bulletPoints) {
    const tailoredResume = generateTailoredResume(originalResume, analysis, bulletPoints);
    const previewContainer = document.getElementById('tailoredResumePreview');
    const contentDiv = previewContainer.querySelector('.resume-content');

    // Convert to HTML with formatting
    const htmlContent = tailoredResume
        .replace(/═+/g, '') // Remove decoration lines
        .split('\n')
        .map(line => {
            const trimmed = line.trim();

            // Section headers (all caps lines)
            if (trimmed === trimmed.toUpperCase() && trimmed.length > 5 && !trimmed.startsWith('▸')) {
                return `<h2>${trimmed}</h2>`;
            }

            // Bullet points
            if (trimmed.startsWith('▸')) {
                const bulletText = trimmed.substring(1).trim();
                // Highlight keywords from JD
                let highlighted = bulletText;
                analysis.presentSkills.forEach(skill => {
                    const regex = new RegExp(`\\b(${skill})\\b`, 'gi');
                    highlighted = highlighted.replace(regex, '<span class="highlight">$1</span>');
                });
                return `<li>${highlighted}</li>`;
            }

            // Regular lines
            if (trimmed) {
                return `<p>${trimmed}</p>`;
            }

            return '';
        })
        .join('');

    contentDiv.innerHTML = htmlContent;

    // Setup copy button
    const copyBtn = document.getElementById('copyResumeBtn');
    copyBtn.onclick = () => copyToClipboard(tailoredResume);

    // Setup download button
    const downloadBtn = document.getElementById('downloadResumeBtn');
    downloadBtn.onclick = () => downloadResume(tailoredResume);
}

// Copy to Clipboard
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        const btn = document.getElementById('copyResumeBtn');
        const originalHTML = btn.innerHTML;
        btn.innerHTML = '<span>✓</span><span>Copied!</span>';
        btn.style.background = 'rgba(67, 233, 123, 0.3)';

        setTimeout(() => {
            btn.innerHTML = originalHTML;
            btn.style.background = '';
        }, 2000);
    }).catch(err => {
        alert('Failed to copy to clipboard. Please select and copy manually.');
        console.error('Copy error:', err);
    });
}

// Download Resume as Text File
function downloadResume(text) {
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Tailored_Resume_' + new Date().toISOString().split('T')[0] + '.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    // Show feedback
    const btn = document.getElementById('downloadResumeBtn');
    const originalHTML = btn.innerHTML;
    btn.innerHTML = '<span>✓</span><span>Downloaded!</span>';
    btn.style.background = 'rgba(67, 233, 123, 0.3)';

    setTimeout(() => {
        btn.innerHTML = originalHTML;
        btn.style.background = '';
    }, 2000);
}

// Animate Score
function animateScore(elementId, targetScore) {
    const element = document.getElementById(elementId);
    let current = 0;
    const increment = targetScore / 50;
    const timer = setInterval(() => {
        current += increment;
        if (current >= targetScore) {
            current = targetScore;
            clearInterval(timer);
        }
        element.textContent = Math.round(current);
    }, 20);
}

// Animate Circular Progress
function animateCircularProgress(circleId, percentage) {
    const circle = document.getElementById(circleId);
    const circumference = 2 * Math.PI * 65; // radius = 65
    const offset = circumference - (percentage / 100) * circumference;

    setTimeout(() => {
        circle.style.strokeDashoffset = offset;
    }, 100);
}

// Update Score Label
function updateScoreLabel(score) {
    const label = document.getElementById('overallLabel');
    if (score >= 80) {
        label.textContent = '🎉 Excellent Match!';
        label.style.color = 'var(--success)';
    } else if (score >= 60) {
        label.textContent = '👍 Good Match';
        label.style.color = 'var(--warning)';
    } else if (score >= 40) {
        label.textContent = '⚠️ Needs Improvement';
        label.style.color = 'var(--warning)';
    } else {
        label.textContent = '❌ Poor Match';
        label.style.color = 'var(--danger)';
    }
}

// Display Skills
function displaySkills(skills, containerId, type) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';

    if (skills.length === 0) {
        container.innerHTML = '<li class="skill-chip" style="background: rgba(255,255,255,0.05); color: var(--text-muted); border: none;">None</li>';
        return;
    }

    skills.forEach(skill => {
        const chip = document.createElement('li');
        chip.className = `skill-chip ${type}`;
        chip.textContent = skill;
        container.appendChild(chip);
    });
}

// Display Keywords
function displayKeywords(keywords, containerId, type) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';

    if (keywords.length === 0) {
        container.innerHTML = '<li class="keyword-chip" style="background: rgba(255,255,255,0.05); color: var(--text-muted); border: none;">None</li>';
        return;
    }

    keywords.forEach(keyword => {
        const chip = document.createElement('li');
        chip.className = `keyword-chip ${type}`;
        chip.textContent = keyword;
        container.appendChild(chip);
    });
}

// Display Bullet Points
function displayBulletPoints(bulletPoints) {
    const container = document.getElementById('bulletPointsList');
    container.innerHTML = '';

    bulletPoints.forEach(bp => {
        const bulletDiv = document.createElement('div');
        bulletDiv.className = 'bullet-point';
        bulletDiv.innerHTML = `
      <span class="bullet-category">${bp.category}</span>
      <p>• ${bp.text}</p>
    `;
        container.appendChild(bulletDiv);
    });
}

// Generate Recommendations
function generateRecommendations(analysis) {
    const container = document.getElementById('recommendationsList');
    container.innerHTML = '';

    const recommendations = [];

    // Skills recommendations
    if (analysis.missingSkills.length > 0) {
        recommendations.push({
            icon: '🎯',
            text: `Add these missing skills to your resume: ${analysis.missingSkills.slice(0, 5).join(', ')}. If you have experience with them, highlight specific projects or achievements.`
        });
    }

    // Keywords recommendations
    if (analysis.missingKeywords.length > 0) {
        recommendations.push({
            icon: '🔑',
            text: `Incorporate these important keywords naturally throughout your resume: ${analysis.missingKeywords.slice(0, 8).join(', ')}. Use them in context of your actual experience.`
        });
    }

    // Action verbs recommendation
    if (analysis.overallScore < 70) {
        recommendations.push({
            icon: '💪',
            text: 'Use strong action verbs like "Spearheaded," "Architected," "Optimized," and "Delivered" to start your bullet points. This makes your achievements more impactful.'
        });
    }

    // Quantification recommendation
    recommendations.push({
        icon: '📊',
        text: 'Add quantifiable metrics to your achievements (e.g., "increased efficiency by 40%", "managed team of 8", "reduced costs by $200K"). Numbers make your impact more tangible.'
    });

    // Tailoring recommendation
    if (analysis.skillsMatchPercentage < 70) {
        recommendations.push({
            icon: '✏️',
            text: 'Tailor your resume specifically for this role by emphasizing relevant experience and skills that match the job description. Consider reordering sections to highlight the most relevant information first.'
        });
    }

    // Format recommendation
    recommendations.push({
        icon: '📝',
        text: 'Ensure your resume is ATS-friendly: use standard section headings (Experience, Education, Skills), avoid tables/graphics for important information, and use common file formats (PDF or DOCX).'
    });

    // Display recommendations
    recommendations.forEach(rec => {
        const recDiv = document.createElement('div');
        recDiv.className = 'recommendation-item';
        recDiv.innerHTML = `
      <div class="recommendation-icon">${rec.icon}</div>
      <div class="recommendation-content">
        <p>${rec.text}</p>
      </div>
    `;
        container.appendChild(recDiv);
    });
}
