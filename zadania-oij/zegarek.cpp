// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zegarek (zeg) - XV OIJ, I etap

    Obserwacje:
    1. Zamieniamy godzinę na liczbę sekund od północy, dodajemy 1 i bierzemy resztę z dzielenia
       przez 24 * 60 * 60 (po 23:59:59 jest 00:00:00).
    2. Wypisujemy z powrotem w formacie HH:MM:SS (z zerami wiodącymi).
    Złożoność: O(1).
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
    int h, m, s;
    cin >> h >> m >> s;
    int t = (h * 3600 + m * 60 + s + 1) % (24 * 3600); // sekunda później
    h = t / 3600; m = t / 60 % 60; s = t % 60;
    cout << setfill('0') << setw(2) << h << ':' << setw(2) << m << ':' << setw(2) << s << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
