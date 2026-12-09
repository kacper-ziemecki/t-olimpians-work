// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Prezenty (prezenty) - VII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Prezent przechodzi przez komin, jeśli któraś jego ściana mieści się w otworze A x B.
       Najlepiej użyć dwóch najmniejszych wymiarów: posortowane d1 <= d2 muszą spełniać
       d1 <= min(A, B) i d2 <= max(A, B) (równość wystarcza - przykład 1).
    2. Liczby do 10^18 i do 10^6 prezentów - szybkie wczytywanie przez fread.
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

static char buf[1 << 16];
int bl = 0, bp = 0;
int gc(){
    if(bp == bl){ bl = fread(buf, 1, sizeof buf, stdin); bp = 0; if(bl <= 0) return -1; }
    return buf[bp++];
}
long long czytaj(){
    int c = gc();
    while(c != -1 && (c < '0' || c > '9')) c = gc();
    long long x = 0;
    while(c >= '0' && c <= '9'){ x = x * 10 + (c - '0'); c = gc(); }
    return x;
}

void solve(){
    long long a = czytaj(), b = czytaj();
    if(a > b) swap(a, b);
    int n = czytaj(), zle = 0;
    string out;
    out.reserve(4 * n + 16);
    for(int i = 0; i < n; i++){
        long long w[3] = {czytaj(), czytaj(), czytaj()};
        sort(w, w + 3);
        if(w[0] <= a && w[1] <= b) out += "TAK\n";
        else { out += "NIE\n"; zle++; }
    }
    cout << out << zle << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
