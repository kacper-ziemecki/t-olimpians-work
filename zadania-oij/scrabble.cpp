// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Scrabble (scr) - XVIII OIJ, II etap

    Obserwacje:
    1. Jeśli fragment da się ułożyć z płytek, to każdy jego podfragment też. Zatem dla początku l
       dobre końce tworzą przedział, a najdalszy koniec r(l) nie maleje wraz z l - dwa wskaźniki.
    2. Fragment musi mieć co najmniej L = ceil(|P| / 2) liter. Dla początku l pasują długości
       L..(r(l) - l), czyli max(0, r(l) - l - L + 1) fragmentów.
    3. Wynik do ok. 2 * 10^10 - long long.
    Złożoność: O(|S| + |P|).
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

typedef long long ll;

void solve(){
    string S, P;
    cin >> S >> P;
    int n = S.size();
    int L = max(1, ((int)P.size() + 1) / 2); // minimalna długość fragmentu
    int dost[26] = {0}, uzyte[26] = {0};     // płytki w zestawie / litery w oknie
    for(char c : P) dost[c - 'a']++;

    ll wynik = 0;
    int r = 0; // okno [l, r) zawsze daje się ułożyć
    for(int l = 0; l < n; l++){
        if(r < l) r = l; // poprzednie okno było puste
        while(r < n && uzyte[S[r] - 'a'] < dost[S[r] - 'a']) uzyte[S[r++] - 'a']++;
        wynik += max(0, r - l - L + 1); // obs. 2
        if(r > l) uzyte[S[l] - 'a']--;  // wyrzucamy S[l] z okna
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
