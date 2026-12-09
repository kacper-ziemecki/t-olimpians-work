// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Ukryte liczby (ukr) - IV OIG, etap I

    Obserwacje:
    1. Przechodzimy napis, budując bieżącą liczbę z kolejnych cyfr (zera wiodące nie
       przeszkadzają); na literze (i na końcu napisu) dodajemy ją do sumy i zerujemy.
    2. Liczb może być ok. 2.5 * 10^6, każda < 10^6 - suma wymaga long long.
    Złożoność: O(n).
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
    string s;
    cin >> n >> s;
    long long suma = 0, liczba = 0;
    for(char c : s){
        if(isdigit(c)) liczba = liczba * 10 + (c - '0');
        else{ suma += liczba; liczba = 0; }
    }
    suma += liczba; // liczba na końcu napisu
    cout << suma << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
