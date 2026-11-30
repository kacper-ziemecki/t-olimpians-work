// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Fulle (ful) - XVII OIJ, II etap

    Obserwacje:
    1. Liczy się tylko, ile razy występuje każda figura (0..4).
    2. Full potrzebuje 3 + 2 = 5 kart, a figury są co najwyżej 4 - więc jedna figura nigdy nie daje
       jednocześnie trójki i pary. Trójka i para w fullu same z siebie mają więc różne figury.
    3. Figura występująca 2 razy daje 1 parę; 3 razy - trójkę albo parę; 4 razy - trójkę albo 2 pary.
    4. Mając T trójek i P par, ułożymy min(T, P) fulli. Przeglądamy więc, ile figur "4" (x) i ile
       figur "3" (y) przeznaczamy na trójki, i bierzemy max z min(x + y, par).
    Złożoność: O(13^2).
*/
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

void solve(){
    string s;
    cin >> s;
    map<char,int> ile;
    for(char c : s) ile[c]++;

    int c4 = 0, c3 = 0, c2 = 0; // liczba figur występujących 4, 3 i 2 razy
    for(auto [fig, k] : ile){
        if(k == 4) c4++;
        else if(k == 3) c3++;
        else if(k == 2) c2++;
    }

    int best = 0;
    for(int x = 0; x <= c4; x++)      // figury "4" użyte jako trójki (reszta daje po 2 pary)
        for(int y = 0; y <= c3; y++){ // figury "3" użyte jako trójki (reszta daje po 1 parze)
            int trojki = x + y;
            int pary = c2 + 2 * (c4 - x) + (c3 - y);
            best = max(best, min(trojki, pary)); // obs. 4
        }
    cout << best << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
