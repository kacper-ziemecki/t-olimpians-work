// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Drzewa (drzewa) - VIII OIG, zawody indywidualne, etap II

    Obserwacje:
    1. Niech v_i = +1 dla sosny, -1 dla jodły, P - sumy prefiksowe. Części to [1, A-1],
       [A+1, B-1], [B+1, N]; wszystkie mają mieć sumę x = P[A-1].
    2. Z trzeciej części P[B] = P[N] - x, a z drugiej P[B-1] = P[A] + x = 2x + v_A.
       Odejmując: v_B = P[N] - 3x - v_A. Dla ustalonego A znamy więc parę (P[B], v_B).
    3. Szukamy najmniejszego B >= A + 2, B <= N - 1 o danej parze. Idziemy z A malejąco,
       dokładając B = A + 2 do tablicy "najmniejsze B dla pary" - ostatnie znalezione A jest
       najmniejsze, a B dla niego najmniejsze.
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
    string s;
    cin >> n >> s;
    vector<int> P(n + 1, 0); // P[i] = (sosny - jodły) wśród pierwszych i drzew
    for(int i = 1; i <= n; i++) P[i] = P[i - 1] + (s[i - 1] == 'S' ? 1 : -1);
    auto v = [&](int i){ return P[i] - P[i - 1]; };
    auto klucz = [&](int y, int vb){ return (y + n) * 2 + (vb == 1); };
    vector<int> naj(2 * (2 * n + 1), INT_MAX); // najmniejsze dopuszczalne B dla pary (P[B], v_B)
    int bA = -1, bB = -1;
    for(int A = n - 2; A >= 2; A--){
        int B0 = A + 2; // od teraz B0 jest dopuszczalne
        if(B0 <= n - 1) naj[klucz(P[B0], v(B0))] = B0;
        int x = P[A - 1];
        int vb = P[n] - 3 * x - v(A); // wymagany rodzaj drzewa B
        if(vb != 1 && vb != -1) continue;
        int y = P[n] - x; // wymagane P[B]
        if(y < -n || y > n) continue;
        int B = naj[klucz(y, vb)];
        if(B != INT_MAX){ bA = A; bB = B; }
    }
    if(bA < 0) cout << "BRAK" << endl;
    else cout << bA << ' ' << bB << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
