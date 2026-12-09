// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Mistrzostwa (mistrzostwa) - X OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Liczba dzieli się przez 3 wtedy i tylko wtedy, gdy suma jej cyfr dzieli się przez 3.
    2. Inne cyfry są ustalone, więc mniejsza cyfra w miejscu ? daje mniejszą liczbę.
       Szukamy najmniejszego d z (suma + d) % 3 == 0, czyli d = (3 - suma % 3) % 3.
    Złożoność: O(|L|).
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
    int suma = 0;
    for(char c : s) if(c != '?') suma += c - '0';
    cout << (3 - suma % 3) % 3 << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
