// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Równoważność (rownowaznosc) - IX OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Operacje X -> XX i XX -> X nie zmieniają zbioru użytych cyfr ani pierwszej i ostatniej cyfry.
    2. Te trzy cechy wyznaczają słowo z dokładnością do operacji: każde słowo binarne da się sprowadzić
       do jednej z postaci 0, 1, 01, 10, 010, 101 (np. 0110 -> 010, 0101 -> 01) - to wolna półgrupa
       idempotentna na dwóch literach, która ma 6 elementów.
    3. Liczby da się wyrównać <=> mają ten sam zbiór cyfr, tę samą pierwszą i tę samą ostatnią cyfrę.
    Złożoność: O(długość napisów).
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
    string a, b;
    cin >> a >> b;
    auto zbior = [](const string &s){ // maska użytych cyfr
        int m = 0;
        for(char c : s) m |= 1 << (c - '0');
        return m;
    };
    bool ok = zbior(a) == zbior(b) && a.front() == b.front() && a.back() == b.back();
    cout << (ok ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
