// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Warcaby (warcaby) - VIII OIG, zawody indywidualne, etap III

    Obserwacje:
    1. Pionek z (r, c) idzie na (r + 1, c - 1) lub (r + 1, c + 1) - ruchy nie zmieniają
       parzystości r + c, więc liczą się tylko pola jednego koloru.
    2. Po obrocie o 45 stopni (x = (r + c) / 2, y = (r - c) / 2) ruchy to x + 1 i y + 1, czyli
       zablokowany ruch = para sąsiednich pól zwykłej kratki (każda para liczona raz).
    3. Maksymalna liczba sąsiedztw N pól kratki (poliomino) to 2N - ceil(2 * sqrt(N)).
       ceil(2 sqrt N) to najmniejsze m z m^2 >= 4N - liczymy dokładnie na liczbach całkowitych.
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
    long long n;
    cin >> n;
    long long m = sqrtl(4 * n);
    while(m * m < 4 * n) m++;
    while(m > 0 && (m - 1) * (m - 1) >= 4 * n) m--;
    cout << 2 * n - m << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
