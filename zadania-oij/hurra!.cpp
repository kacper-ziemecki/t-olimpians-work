// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Hurra! (hur) - XIV OIJ, I etap

    Obserwacje:
    1. Liczba podzielna przez 7 i 11 to liczba podzielna przez 77 - ten przypadek sprawdzamy
       najpierw (Wiwat!), potem osobno 7 (Hurra!) i 11 (Super!).
    2. Wypisujemy do 10^6 wierszy - szybkie wyjście ('\n' zamiast endl z flush).
    Złożoność: O(N).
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
    for(int i = 1; i <= n; i++){
        if(i % 77 == 0) cout << "Wiwat!" << endl;
        else if(i % 7 == 0) cout << "Hurra!" << endl;
        else if(i % 11 == 0) cout << "Super!" << endl;
        else cout << i << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
