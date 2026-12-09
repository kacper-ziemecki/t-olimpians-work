// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zliczacz liter (zli) - I OIG, etap I

    Obserwacje:
    1. Wczytujemy kolejne wiersze (getline, bo zawierają spacje) i zliczamy osobno małe
       i wielkie litery; spacje i inne znaki pomijamy.
    2. Wypisujemy najpierw 'a'..'z', potem 'A'..'Z', tylko litery o niezerowej liczbie.
    Złożoność: O(długość tekstu).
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
    int n;
    cin >> n;
    string s;
    getline(cin, s); // reszta pierwszego wiersza
    vector<long long> male(26, 0), duze(26, 0);
    for(int i = 0; i < n && getline(cin, s); i++)
        for(char c : s){
            if('a' <= c && c <= 'z') male[c - 'a']++;
            if('A' <= c && c <= 'Z') duze[c - 'A']++;
        }
    for(int c = 0; c < 26; c++) if(male[c]) cout << char('a' + c) << ' ' << male[c] << endl;
    for(int c = 0; c < 26; c++) if(duze[c]) cout << char('A' + c) << ' ' << duze[c] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
