USE thiran_db;

-- Imported from the supplied question bank; answer indexes are zero-based for the application.
-- Sequence choices use arrows because the application stores options as comma-separated text.
-- The noun question is phrased to distinguish the person from the second noun, "lesson".
CREATE TEMPORARY TABLE practice_question_seed_stage (
    category VARCHAR(20) NOT NULL,
    prompt VARCHAR(1200) NOT NULL,
    `options` VARCHAR(2000) NOT NULL,
    correct_option INT NOT NULL,
    explanation VARCHAR(1000) NULL,
    difficulty VARCHAR(20) NOT NULL
);

INSERT INTO practice_question_seed_stage (category, prompt, `options`, correct_option, explanation, difficulty)
VALUES
('VERBAL', 'Choose the synonym of "Happy".', 'Sad,Joyful,Angry,Tired', 1, 'Happy and joyful both mean feeling pleasure or happiness.', 'EASY'),
('VERBAL', 'Choose the antonym of "Hot".', 'Warm,Cold,Heat,Boiling', 1, 'Cold is the opposite meaning of hot.', 'EASY'),
('VERBAL', 'Fill in the blank: She _____ to college every day.', 'Go,Goes,Going,Gone', 1, 'She is singular, so the verb takes s in the simple present tense.', 'EASY'),
('VERBAL', 'Choose the correctly spelled word.', 'Recieve,Receive,Receeve,Receve', 1, 'The correct spelling is Receive.', 'EASY'),
('VERBAL', 'What is the plural of Child?', 'Childs,Childes,Children,Childrens', 2, 'Children is the irregular plural form of Child.', 'EASY'),
('VERBAL', 'Identify the person named in the sentence: The teacher explains the lesson.', 'The,Teacher,Explains,Lesson', 1, 'Teacher is a noun because it names a person.', 'EASY'),
('VERBAL', 'Choose the correct article: He is _____ honest person.', 'A,An,The,No article', 1, 'Honest begins with a vowel sound, so we use An.', 'EASY'),
('VERBAL', 'Choose the synonym of Abundant.', 'Scarce,Plenty,Limited,Rare', 1, 'Abundant means available in large quantities or plenty.', 'MEDIUM'),
('VERBAL', 'Choose the antonym of Expand.', 'Increase,Extend,Contract,Enlarge', 2, 'Expand means to increase in size, while contract means to decrease in size.', 'MEDIUM'),
('VERBAL', 'Fill in the blank: Neither Ram nor his friends _____ present at the meeting.', 'Is,Are,Was,Has', 1, 'With Neither nor, the verb agrees with the nearer subject friends.', 'MEDIUM'),
('VERBAL', 'Choose the grammatically correct sentence.', 'She don''t know the answer.,She doesn''t knows the answer.,She doesn''t know the answer.,She not know the answer.', 2, 'Doesn''t is followed by the base form of the verb know.', 'MEDIUM'),
('VERBAL', 'Identify the adjective: The intelligent student solved the problem.', 'Student,Solved,Intelligent,Problem', 2, 'Intelligent describes the quality of the student.', 'MEDIUM'),
('VERBAL', 'Choose the correct preposition: He has been working here _____ 2020.', 'For,Since,From,By', 1, 'Since is used to indicate a specific starting point in time.', 'MEDIUM'),
('VERBAL', 'Change into passive voice: The manager approved the proposal.', 'The proposal is approved by the manager.,The proposal was approved by the manager.,The manager was approved by the proposal.,The proposal has approve by the manager.', 1, 'Simple past active voice changes to was or were plus past participle in passive voice.', 'MEDIUM'),
('VERBAL', 'Choose the correct meaning of the idiom Once in a blue moon.', 'Every day,Very rarely,Very frequently,At night', 1, 'Once in a blue moon means something that happens very rarely.', 'DIFFICULT'),
('VERBAL', 'Identify the error: Each of the students have submitted their assignments.', 'Each of,The students,Have submitted,Their assignments', 2, 'Each is singular, so have should be replaced with has.', 'DIFFICULT'),
('VERBAL', 'Choose the correct indirect speech: He said, I am busy.', 'He said that I am busy.,He said that he was busy.,He says that he is busy.,He said that he has busy.', 1, 'In reported speech, I am changes to he was when the reporting verb is in the past.', 'DIFFICULT'),
('VERBAL', 'Despite facing several difficulties, she remained _____ and completed the project successfully.', 'Hesitant,Determined,Careless,Confused', 1, 'Determined means having a strong intention to achieve something despite difficulties.', 'DIFFICULT'),
('VERBAL', 'Choose the correct sentence.', 'No sooner he arrived than it started raining.,No sooner had he arrived than it started raining.,No sooner did he arrived than it started raining.,No sooner he had arrived when it started raining.', 1, 'The correct structure is No sooner had plus subject plus past participle plus than.', 'DIFFICULT'),
('VERBAL', 'What is the meaning of: Although he was inexperienced, he managed to complete the task efficiently.', 'He failed because he was inexperienced.,He completed the task despite having little experience.,He refused to complete the task.,He needed someone else to complete the task.', 1, 'Although shows contrast, meaning he succeeded despite having little experience.', 'DIFFICULT'),
('LOGICAL', 'Find the next number: 2, 4, 6, 8, __.', '9,10,12,14', 1, 'Each number increases by 2; 8 plus 2 equals 10.', 'EASY'),
('LOGICAL', 'Find the odd one out.', 'Apple,Mango,Banana,Carrot', 3, 'Carrot is a vegetable, while the others are fruits.', 'EASY'),
('LOGICAL', 'Find the next letter: A, C, E, G, __.', 'H,I,J,K', 1, 'Every alternate letter is selected: A, C, E, G, I.', 'EASY'),
('LOGICAL', 'If CAT is coded as DBU, how is DOG coded?', 'EPH,EOG,FPH,DPH', 0, 'Each letter is replaced by its next alphabet letter: D becomes E, O becomes P and G becomes H.', 'EASY'),
('LOGICAL', 'Ravi is taller than Kumar. Kumar is taller than Arun. Who is the shortest?', 'Ravi,Kumar,Arun,Cannot be determined', 2, 'Ravi is taller than Kumar, and Kumar is taller than Arun.', 'EASY'),
('LOGICAL', 'If today is Monday, what day will it be after 5 days?', 'Thursday,Friday,Saturday,Sunday', 2, 'Counting five days after Monday gives Saturday.', 'EASY'),
('LOGICAL', 'Which number is different from the others?', '16,25,36,45', 3, '16, 25 and 36 are perfect squares, but 45 is not.', 'EASY'),
('LOGICAL', 'Find the missing number: 3, 9, 27, 81, __.', '162,189,243,324', 2, 'Each number is multiplied by 3; 81 multiplied by 3 equals 243.', 'MEDIUM'),
('LOGICAL', 'If NORTH is coded as OPSUI, how is SOUTH coded using the same pattern?', 'TPVUI,TPVTH,RNTUG,TQWUI', 0, 'Each letter is replaced by its next alphabet letter: SOUTH becomes TPVUI.', 'MEDIUM'),
('LOGICAL', 'A person walks 5 km north, turns right and walks 3 km, then turns right and walks 5 km. How far is he from the starting point?', '2 km,3 km,5 km,8 km', 1, 'The 5 km north and 5 km south cancel out, leaving 3 km east.', 'MEDIUM'),
('LOGICAL', 'A is the father of B. B is the sister of C. C is the son of D. How is D related to A?', 'Brother,Wife,Sister,Cannot be determined', 3, 'D is a parent of C, but the given information does not establish D relationship with A.', 'MEDIUM'),
('LOGICAL', 'Find the next number: 1, 4, 9, 16, 25, __.', '30,35,36,49', 2, 'These are consecutive squares: 1 squared, 2 squared, 3 squared, 4 squared, 5 squared and 6 squared.', 'MEDIUM'),
('LOGICAL', 'In a class, 25 students like cricket, 20 like football and 10 like both. How many students like at least one game?', '30,35,40,45', 1, 'At least one equals 25 plus 20 minus 10, which gives 35 students.', 'MEDIUM'),
('LOGICAL', 'Arrange in logical order: 1. Interview 2. Application 3. Job Offer 4. Written Test.', '2 -> 4 -> 1 -> 3,1 -> 2 -> 4 -> 3,4 -> 2 -> 3 -> 1,3 -> 1 -> 2 -> 4', 0, 'The correct sequence is Application, Written Test, Interview and Job Offer.', 'MEDIUM'),
('LOGICAL', 'Find the missing number: 2, 6, 12, 20, 30, 42, __.', '48,52,56,60', 2, 'The differences are 4, 6, 8, 10, 12 and 14. Therefore 42 plus 14 equals 56.', 'DIFFICULT'),
('LOGICAL', 'Five people A, B, C, D and E are sitting in a row. A is left of B. C is right of B. D is left of A. E is right of C. Who is sitting in the middle?', 'A,B,C,D', 1, 'The order is D, A, B, C, E. Therefore B is in the middle.', 'DIFFICULT'),
('LOGICAL', 'If all pens are books and all books are bags, which conclusion is definitely true?', 'All bags are pens,All pens are bags,No pens are bags,Some bags are not books', 1, 'Since all pens are books and all books are bags, all pens must be bags.', 'DIFFICULT'),
('LOGICAL', 'In a certain code, TABLE is written as UBCMF. How is CHAIR written using the same coding pattern?', 'DIBJS,DIBIR,EIBJS,DHCJS', 0, 'Each letter is replaced by its next alphabet letter: CHAIR becomes DIBJS.', 'DIFFICULT'),
('LOGICAL', 'A man introduces a woman as the daughter of the only son of his mother. How is the woman related to the man?', 'Sister,Daughter,Mother,Wife', 1, 'The only son of his mother is the man himself, so the woman is his daughter.', 'DIFFICULT'),
('LOGICAL', 'Six people are standing in a line. P is ahead of Q. R is behind Q. S is ahead of P. T is behind R. U is ahead of S. Who is standing first?', 'P,Q,S,U', 3, 'The order is U, S, P, Q, R, T. Therefore U is first.', 'DIFFICULT'),
('APTITUDE', 'What is 20 percent of 500?', '50,100,150,200', 1, '20 divided by 100 multiplied by 500 equals 100.', 'EASY'),
('APTITUDE', 'Find the average of 10, 20, 30, 40 and 50.', '20,25,30,35', 2, 'Average equals the sum of all numbers divided by 5, which gives 30.', 'EASY'),
('APTITUDE', 'What is the square of 15?', '125,200,225,250', 2, '15 multiplied by 15 equals 225.', 'EASY'),
('APTITUDE', 'Find the LCM of 4 and 6.', '8,10,12,24', 2, '12 is the smallest number divisible by both 4 and 6.', 'EASY'),
('APTITUDE', 'A pen costs 15 rupees. What is the cost of 8 pens?', '100,110,120,130', 2, '15 multiplied by 8 equals 120 rupees.', 'EASY'),
('APTITUDE', 'A person travels 60 km in 2 hours. Find the speed.', '20 km/hr,30 km/hr,40 km/hr,50 km/hr', 1, 'Speed equals distance divided by time: 60 divided by 2 equals 30 km/hr.', 'EASY'),
('APTITUDE', 'If x plus 10 equals 25, find x.', '10,15,20,25', 1, 'x equals 25 minus 10, which gives 15.', 'EASY'),
('APTITUDE', 'A product is purchased for 800 rupees and sold for 1000 rupees. Find the profit percentage.', '20%,25%,30%,35%', 1, 'Profit equals 200 rupees. Profit percentage equals 200 divided by 800 multiplied by 100, which gives 25%.', 'MEDIUM'),
('APTITUDE', 'Find the simple interest on 6000 rupees at 5% per annum for 3 years.', '600,800,900,1000', 2, 'Simple interest equals 6000 multiplied by 5 multiplied by 3 divided by 100, which gives 900 rupees.', 'MEDIUM'),
('APTITUDE', 'The ratio of boys to girls in a class is 3:2. If the total number of students is 50, how many boys are there?', '20,25,30,35', 2, 'Boys equals 3 divided by 5 multiplied by 50, which gives 30.', 'MEDIUM'),
('APTITUDE', 'A train travels 240 km in 4 hours. How much distance will it cover in 7 hours at the same speed?', '360 km,400 km,420 km,450 km', 2, 'Speed equals 240 divided by 4, which is 60 km/hr. Distance equals 60 multiplied by 7, which is 420 km.', 'MEDIUM'),
('APTITUDE', 'A can complete a work in 12 days and B can complete it in 6 days. How many days will they take together?', '3 days,4 days,5 days,6 days', 1, 'Combined work per day equals 1/12 plus 1/6, which is 1/4. Therefore they take 4 days.', 'MEDIUM'),
('APTITUDE', 'A shirt marked at 1500 rupees is sold at a discount of 20%. Find the selling price.', '1000,1100,1200,1300', 2, 'Discount equals 300 rupees. Selling price equals 1500 minus 300, which is 1200 rupees.', 'MEDIUM'),
('APTITUDE', 'Find the next number: 5, 10, 20, 40, __.', '50,60,70,80', 3, 'Each number is multiplied by 2. Therefore 40 multiplied by 2 equals 80.', 'MEDIUM'),
('APTITUDE', 'A train 150 metres long crosses a pole in 10 seconds. Find its speed in km/hr.', '45 km/hr,50 km/hr,54 km/hr,60 km/hr', 2, 'Speed equals 150 divided by 10, which is 15 m/s. Converting to km/hr gives 15 multiplied by 18/5, which equals 54 km/hr.', 'DIFFICULT'),
('APTITUDE', 'The present ages of a father and son are in the ratio 5:2. After 10 years, their ages will be in the ratio 2:1. Find the father present age.', '40 years,45 years,50 years,55 years', 2, 'Let their ages be 5x and 2x. Solving (5x + 10)/(2x + 10) = 2 gives x = 10. Father age is 50 years.', 'DIFFICULT'),
('APTITUDE', 'A sum of money becomes 12100 rupees in 2 years at 10% compound interest per annum. Find the principal.', '9000,10000,11000,12000', 1, 'Principal equals 12100 divided by 1.1 multiplied by 1.1, which gives 10000 rupees.', 'DIFFICULT'),
('APTITUDE', 'A person spends 30% of his salary on rent and 40% of the remaining salary on food. If he saves 8400 rupees, find his total salary.', '18000,20000,22000,24000', 1, 'After rent, 70% remains. After food, savings are 60% of 70%, or 42% of salary. Salary equals 8400 divided by 0.42, which gives 20000 rupees.', 'DIFFICULT'),
('APTITUDE', 'A pipe can fill a tank in 6 hours, while another pipe can empty it in 9 hours. If both pipes are opened together, how long will it take to fill the tank?', '12 hours,15 hours,18 hours,20 hours', 2, 'Net filling rate equals 1/6 minus 1/9, which is 1/18. Therefore the tank fills in 18 hours.', 'DIFFICULT'),
('APTITUDE', 'The average of 8 numbers is 25. If one number, 32, is replaced by 48, what is the new average?', '26,27,28,29', 1, 'New average equals (8 multiplied by 25 minus 32 plus 48) divided by 8, which gives 27.', 'DIFFICULT');

UPDATE practice_questions q
JOIN practice_question_seed_stage s
    ON q.prompt = s.prompt AND q.category IN (s.category, 'QUANTITATIVE')
SET q.category = s.category,
    q.`options` = s.`options`,
    q.correct_option = s.correct_option,
    q.explanation = s.explanation,
    q.difficulty = s.difficulty;
SET @practice_questions_updated = ROW_COUNT();

INSERT INTO practice_questions (category, prompt, `options`, correct_option, explanation, difficulty)
SELECT s.category, s.prompt, s.`options`, s.correct_option, s.explanation, s.difficulty
FROM practice_question_seed_stage s
WHERE NOT EXISTS (
    SELECT 1 FROM practice_questions q
    WHERE q.category = s.category AND q.prompt = s.prompt
);
SET @practice_questions_added = ROW_COUNT();
SELECT @practice_questions_added AS practice_questions_added,
       @practice_questions_updated AS practice_questions_updated;
DROP TEMPORARY TABLE practice_question_seed_stage;
