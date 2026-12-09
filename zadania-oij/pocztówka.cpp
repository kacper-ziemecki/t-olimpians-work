// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Pocztówka (poc) - III OIG, etap II

    Obserwacje:
    1. Kompozycja to spójny fragment ciągu gór; wszystkich jest n(n+1)/2.
    2. Odejmujemy fragmenty bez góry o wysokości >= m: leżą one w całości w maksymalnych
       blokach "niskich" gór, a blok długości L zawiera L(L+1)/2 fragmentów.
    3. Wynik do ok. 5 * 10^11 - long long.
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
    long long n, m;
    cin >> n >> m;
    long long wynik = n * (n + 1) / 2, blok = 0; // blok - długość bieżącego bloku niskich gór
    for(int i = 0; i < n; i++){
        long long h;
        cin >> h;
        if(h < m) blok++;
        else blok = 0;
        wynik -= blok; // fragmenty z samych niskich gór kończące się na i
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
