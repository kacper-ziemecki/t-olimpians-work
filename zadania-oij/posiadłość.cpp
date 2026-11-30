// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Posiadłość (pos) - XIV OIJ, II etap (próbne)

    Obserwacje:
    1. Każda liczba x z [A, B] różna od B ma wspólny z B prefiks, a potem na pozycji i mniejszą cyfrę.
       Wśród takich x największą sumę cyfr ma c_i = (prefiks B) (B_i - 1) 99...9.
    2. Jeśli c_i < A, to każda liczba z tym prefiksem i mniejszą cyfrą na pozycji i jest < A,
       więc taka grupa odpada.
    3. Odpowiedź = max(s(B), max po i z B_i > 0 i c_i >= A z s(c_i)).
    Złożoność: O(liczba cyfr^2).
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

int s(const string &x){ int r = 0; for(char c : x) r += c - '0'; return r; }

void solve(){
    long long a, b;
    cin >> a >> b;
    string B = to_string(b);
    int ans = s(B);
    for(size_t i = 0; i < B.size(); i++){
        if(B[i] == '0') continue;
        string c = B;
        c[i]--;                                          // mniejsza cyfra na pozycji i
        for(size_t j = i + 1; j < c.size(); j++) c[j] = '9'; // dalej same dziewiątki
        if(stoll(c) >= a) ans = max(ans, s(c));
    }
    cout << ans << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
